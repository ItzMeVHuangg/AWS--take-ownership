import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import ProductPage from './pages/ProductPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import ConfirmationPage from './pages/ConfirmationPage'
import OrderLookup from './pages/OrderLookup'
import Credits from './pages/Credits'
import AdminProducts from './pages/admin/AdminProducts'
import AdminProductForm from './pages/admin/AdminProductForm'
import AdminOrders from './pages/admin/AdminOrders'
import AdminOverview from './pages/admin/AdminOverview'

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/san-pham/:id" element={<ProductPage />} />
          <Route path="/gio-hang" element={<CartPage />} />
          <Route path="/dat-hang" element={<CheckoutPage />} />
          <Route path="/xac-nhan" element={<ConfirmationPage />} />
          <Route path="/tra-don" element={<OrderLookup />} />
          <Route path="/credits" element={<Credits />} />
          <Route path="/admin" element={<AdminOverview />} />
          <Route path="/admin/san-pham" element={<AdminProducts />} />
          <Route path="/admin/san-pham/them" element={<AdminProductForm />} />
          <Route path="/admin/san-pham/:id" element={<AdminProductForm />} />
          <Route path="/admin/don-hang" element={<AdminOrders />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
