import { lazy, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './styles/tokens.css'
import './styles/app.css'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'

const Shop = lazy(() => import('./pages/Shop.jsx'))
const Product = lazy(() => import('./pages/Product.jsx'))
const TryOn = lazy(() => import('./pages/TryOn.jsx'))
const Quiz = lazy(() => import('./pages/Quiz.jsx'))
const Booking = lazy(() => import('./pages/Booking.jsx'))
const Cart = lazy(() => import('./pages/Cart.jsx'))
const Checkout = lazy(() => import('./pages/Checkout.jsx'))
const Thanks = lazy(() => import('./pages/Thanks.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
const Faq = lazy(() => import('./pages/Faq.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

const preferred = () => {
  const l = (navigator.language || 'fr').slice(0, 2)
  return ['fr', 'ar', 'en'].includes(l) ? l : 'fr'
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to={`/${preferred()}`} replace />} />
        <Route path="/:lang" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="boutique" element={<Shop />} />
          <Route path="monture/:slug" element={<Product />} />
          <Route path="essayage/:slug?" element={<TryOn />} />
          <Route path="quiz" element={<Quiz />} />
          <Route path="rendez-vous" element={<Booking />} />
          <Route path="panier" element={<Cart />} />
          <Route path="commande" element={<Checkout />} />
          <Route path="commande/merci/:ref" element={<Thanks />} />
          <Route path="a-propos" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="faq" element={<Faq />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
