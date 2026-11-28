import { eventService } from '@/src/services/event.service'
import { commerceService } from '@/src/services/commerce.service'

function nullableString(value: unknown) {
  return typeof value === 'string' ? value : null
}

class EventCommerceService {
  async getUserEventPageData(userId: string) {
    const events = await eventService.getUserEventPageData(userId)

    return Promise.all(
      events.map(async (event) => {
        const ticket = await commerceService.getEventTicket(event.id)
        if (!ticket.mapped) return event
        if (!ticket.offer) {
          return {
            ...event,
            is_paid: true,
            price: 0,
            payment_status: null,
            payment_order_id: null,
            payment_snap_token: null,
          }
        }
        if (ticket.offer.price <= 0) return event

        const latestOrder = await commerceService.getLatestOrderForProduct(userId, ticket.offer.id)
        const isPendingOrder = latestOrder?.paymentStatus === 'pending'
        return {
          ...event,
          is_paid: true,
          price: ticket.offer.price,
          payment_status: nullableString(latestOrder?.paymentStatus),
          payment_order_id: isPendingOrder ? nullableString(latestOrder?.id) : null,
          payment_snap_token: isPendingOrder ? nullableString(latestOrder?.snapToken) : null,
        }
      }),
    )
  }
}

export const eventCommerceService = new EventCommerceService()
