import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get('orderId');
    const productId = searchParams.get('productId');

    if (orderId) {
      // Get reviews for a specific order
      const reviews = await prisma.review.findMany({
        where: { orderId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          order: {
            include: {
              orderProducts: {
                include: {
                  product: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return NextResponse.json(reviews);
    } else if (productId) {
      // Get reviews for a specific product (from all orders containing this product)
      const productIdNum = parseInt(productId);
      if (isNaN(productIdNum)) {
        return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
      }

      // Find all orders that contain this product and have reviews
      const reviews = await prisma.review.findMany({
        where: {
          order: {
            orderProducts: {
              some: {
                productId: productIdNum
              }
            }
          }
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          order: {
            include: {
              orderProducts: {
                where: {
                  productId: productIdNum
                },
                include: {
                  product: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return NextResponse.json(reviews);
    } else {
      return NextResponse.json({ error: "Either orderId or productId is required" }, { status: 400 });
    }
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string } | null)?.id;

    if (!userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await req.json();
    const { orderId, rating, comment } = body;

    if (!orderId || !rating) {
      return NextResponse.json(
        { error: "Order ID and rating are required" },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    // Verify the order belongs to the user and is delivered
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        userId: true,
        status: true,
        delivered: true
      }
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.userId !== userId) {
      return NextResponse.json(
        { error: "You can only review your own orders" },
        { status: 403 }
      );
    }

    if (order.status !== 'DELIVERED' && !order.delivered) {
      return NextResponse.json(
        { error: "You can only review delivered orders" },
        { status: 400 }
      );
    }

    // Check if user already reviewed this order
    const existingReview = await prisma.review.findUnique({
      where: {
        orderId_userId: {
          orderId,
          userId
        }
      }
    });

    if (existingReview) {
      return NextResponse.json(
        { error: "You have already reviewed this order" },
        { status: 400 }
      );
    }

    // Create the review
    const review = await prisma.review.create({
      data: {
        orderId,
        userId,
        rating,
        comment
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error("Error creating review:", error);
    return NextResponse.json(
      { error: "Failed to create review" },
      { status: 500 }
    );
  }
}
