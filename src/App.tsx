import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Header from './components/Header/Header'
import CatalogPage from './pages/CatalogPage/CatalogPage'
import ProductPage from './pages/ProductPage/ProductPage'
import CartPage from './pages/CartPage/CartPage'
import FavoritesPage from './pages/FavoritesPage/FavoritesPage'
import NotFoundPage from './pages/NotFoundPage/NotFoundPage'
import OrdersPage from './pages/OrdersPage/OrdersPage'
import SignUp from './pages/SignUp'

function App() {
    const [isRegistered, setIsRegistered] = useState(Boolean(localStorage.getItem('user')))

    if (!isRegistered) {
        return <SignUp onRegistered={() => setIsRegistered(true)} />
    }

    return (
        <>
            <Header
                onLogout={() => {
                    localStorage.removeItem('user')
                    setIsRegistered(false)
                }}
            />
            <Routes>
                <Route path="/" element={<CatalogPage />} />
                <Route path="/product/:id" element={<ProductPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/favorites" element={<FavoritesPage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </>
    )
}

export default App
