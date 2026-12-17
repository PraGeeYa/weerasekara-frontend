import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ProtectedRoute, ScrollToTop } from './components/ui';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';

// Public website
import Home from './pages/public/Home';
import About from './pages/public/About';
import Products from './pages/public/Products';
import ProductDetails from './pages/public/ProductDetails';
import Services from './pages/public/Services';
import Projects from './pages/public/Projects';
import Calculator from './pages/public/Calculator';
import Quote from './pages/public/Quote';
import Cart from './pages/public/Cart';
import Checkout from './pages/public/Checkout';
import OrderSuccess from './pages/public/OrderSuccess';
import TrackOrder from './pages/public/TrackOrder';
import Contact from './pages/public/Contact';
import FAQ from './pages/public/FAQ';
import NotFound from './pages/public/NotFound';

// Auth
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';

// Customer portal
import CustomerDashboard from './pages/customer/Dashboard';
import MyOrders from './pages/customer/MyOrders';
import OrderDetails from './pages/customer/OrderDetails';
import MyQuotations from './pages/customer/MyQuotations';
import Profile from './pages/customer/Profile';

// Admin portal
import AdminHome from './pages/admin/AdminDashboard';
import OrderManagement from './pages/admin/OrderManagement';
import QuotationManagement from './pages/admin/QuotationManagement';
import CustomerManagement from './pages/admin/CustomerManagement';
import InquiryManagement from './pages/admin/InquiryManagement';
import ProductManagement from './pages/admin/ProductManagement';
import FinanceManagement from './pages/admin/FinanceManagement';
import TransactionHistory from './pages/admin/TransactionHistory';
import EmployeePayroll from './pages/admin/EmployeePayroll';
import EmployeeManagement from './pages/admin/EmployeeManagement';
import SystemLogs from './pages/admin/SystemLogs';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:id" element={<ProductDetails />} />
              <Route path="/services" element={<Services />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/calculator" element={<Calculator />} />
              <Route path="/quote" element={<Quote />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order-success" element={<OrderSuccess />} />
              <Route path="/track" element={<TrackOrder />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/faq" element={<FAQ />} />

              <Route
                path="/account"
                element={
                  <ProtectedRoute>
                    <CustomerLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<CustomerDashboard />} />
                <Route path="orders" element={<MyOrders />} />
                <Route path="orders/:id" element={<OrderDetails />} />
                <Route path="quotations" element={<MyQuotations />} />
                <Route path="profile" element={<Profile />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Route>

            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            <Route
              path="/admin"
              element={
                <ProtectedRoute admin>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminHome />} />
              <Route path="orders" element={<OrderManagement />} />
              <Route path="quotations" element={<QuotationManagement />} />
              <Route path="customers" element={<CustomerManagement />} />
              <Route path="inquiries" element={<InquiryManagement />} />
              <Route path="products" element={<ProductManagement />} />
              <Route path="finance" element={<FinanceManagement />} />
              <Route path="ledger" element={<TransactionHistory />} />
              <Route path="payroll" element={<EmployeePayroll />} />
              <Route path="employees" element={<EmployeeManagement />} />
              <Route path="logs" element={<SystemLogs />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
