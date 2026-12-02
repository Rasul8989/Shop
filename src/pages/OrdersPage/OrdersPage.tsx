import { useEffect, useState } from 'react'
import type { CartItem } from '../../types/product'
import styles from './OrdersPage.module.css'

interface Order {
    id: number
    date: string
    name: string
    phone: string
    address: string
    comment: string
    items: CartItem[]
    total: number
}

function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([])

    useEffect(() => {
        try {
            const savedOrders = localStorage.getItem('shop-orders')

            if (savedOrders) {
                setOrders(JSON.parse(savedOrders))
            }
        } catch {
            setOrders([])
        }
    }, [])

    if (orders.length === 0) {
        return (
            <div className={styles.page}>
                <h1>Order history</h1>
                <p>You have no orders yet.</p>
            </div>
        )
    }

    return (
        <div className={styles.page}>
            <h1>Order history</h1>

            <div className={styles.list}>
                {orders.map((order) => (
                    <div className={styles.order} key={order.id}>
                        <h2>Order № {order.id}</h2>
                        <p>Date: {order.date}</p>
                        <p>Name: {order.name}</p>
                        <p>Phone: {order.phone}</p>
                        <p>Address: {order.address}</p>

                        {order.comment && <p>Comment: {order.comment}</p>}

                        <h3>Products:</h3>

                        {order.items.map((item) => (
                            <p key={item.product.id}>
                                {item.product.title} — {item.quantity} × {item.product.price} $
                            </p>
                        ))}

                        <h3>Total: {order.total} $</h3>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default OrdersPage