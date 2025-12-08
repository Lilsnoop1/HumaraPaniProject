import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string } | null)?.id;

    if (!userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Fetch all orders that contain products owned by the current user
    const orders = await prisma.order.findMany({
      where: {
        orderProducts: {
          some: {
            product: {
              ownerId: userId
            }
          }
        }
      },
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
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Filter and group orders by the products owned by this user
    const sellerOrders = orders.map(order => {
      // Only include orderProducts that belong to this seller
      const sellerOrderProducts = order.orderProducts.filter(op =>
        op.product.ownerId === userId
      );

      return {
        ...order,
        orderProducts: sellerOrderProducts
      };
    }).filter(order => order.orderProducts.length > 0); // Remove orders with no seller products

    return NextResponse.json(sellerOrders);
  } catch (error) {
    console.error("Error fetching seller orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
