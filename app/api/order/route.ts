import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { NextResponse } from "next/server";
import { Client } from "pg";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string; email?: string | null } | null)?.id;

    if (!userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await req.json();
    const { 
      phoneNumber, 
      orderInfo, 
      address, 
      orderPerson,
      products // Array of { productId, quantity }
    } = body;

    // Validate required fields
    if (!phoneNumber || !orderInfo || !address || !orderPerson || !products || products.length === 0) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const accountEmail = session?.user?.email || "";

    // Get the last order number and increment it
    const lastOrder = await prisma.order.findFirst({
      orderBy: { orderNumber: 'desc' },
      select: { orderNumber: true }
    });

    const orderNumber = lastOrder ? lastOrder.orderNumber + 1 : 1;

    // Create the order with order products
    const order = await prisma.order.create({
      data: {
        orderNumber,
        accountEmail,
        phoneNumber,
        orderInfo,
        address,
        orderPerson,
        userId,
        status: 'PENDING', // New orders are pending by default
        delivered: false, // Keep for backward compatibility
        orderProducts: {
          create: products.map((product: { productId: number; quantity: number }) => ({
            productId: product.productId,
            quantity: product.quantity || 1
          }))
        }
      },
      include: {
        orderProducts: {
          include: {
            product: true
          }
        }
      }
    });

    // Send SSE notification for new order
    try {
      const client = new Client({ connectionString: process.env.DATABASE_URL });
      await client.connect();
      await client.query("NOTIFY order_updates, $1", [
        JSON.stringify({
          type: "NEW_ORDER",
          order: {
            id: order.id,
            orderNumber: order.orderNumber,
            status: order.status,
            createdAt: order.createdAt
          }
        })
      ]);
      await client.end();
    } catch (notifyError) {
      console.error("Failed to send order notification:", notifyError);
      // Don't fail the request if notification fails
    }

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}

