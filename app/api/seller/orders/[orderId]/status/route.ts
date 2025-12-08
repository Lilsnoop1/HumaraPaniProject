import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { Client } from "pg";

interface RouteParams {
  params: Promise<{ orderId: string }>
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string } | null)?.id;

    if (!userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { orderId } = await params;
    const body = await req.json();
    const { status } = body;

    // Validate status
    const validStatuses = ['PENDING', 'CONFIRMED', 'IN_TRANSIT', 'DELIVERED'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid status. Must be one of: PENDING, CONFIRMED, IN_TRANSIT, DELIVERED" },
        { status: 400 }
      );
    }

    // Check if the user owns any products in this order
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        orderProducts: {
          include: {
            product: true
          }
        }
      }
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Check if user owns any products in this order
    const ownsProducts = order.orderProducts.some(op => op.product.ownerId === userId);
    if (!ownsProducts) {
      return NextResponse.json(
        { error: "You can only update orders for products you own" },
        { status: 403 }
      );
    }

    // Prevent updating cancelled orders
    if (order.status === 'CANCELLED') {
      return NextResponse.json(
        { error: "Cannot update a cancelled order" },
        { status: 400 }
      );
    }

    // Update order status
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { status },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phoneNumber: true
          }
        },
        orderProducts: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                capacity: true,
                vehicleType: true,
                driverName: true,
                driverPhone: true,
                operationalStatus: true,
                ownerId: true
              }
            }
          }
        }
      }
    });

    // Send SSE notification for order status update
    try {
      const client = new Client({ connectionString: process.env.DATABASE_URL });
      await client.connect();
      await client.query("NOTIFY order_updates, $1", [
        JSON.stringify({
          type: "ORDER_STATUS_UPDATE",
          order: {
            id: updatedOrder.id,
            orderNumber: updatedOrder.orderNumber,
            status: updatedOrder.status,
            updatedAt: updatedOrder.updatedAt
          }
        })
      ]);
      await client.end();
    } catch (notifyError) {
      console.error("Failed to send order status notification:", notifyError);
      // Don't fail the request if notification fails
    }

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error("Error updating order status:", error);
    return NextResponse.json(
      { error: "Failed to update order status" },
      { status: 500 }
    );
  }
}
