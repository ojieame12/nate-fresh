import { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, Outlet, Navigate } from "react-router-dom";
import { SpinnerGap } from "@phosphor-icons/react";
import { BottomNav } from "./ui/components/BottomNav";

// Critical path - load immediately (onboarding is the entry point)
import OnboardingFlow from "./ui/onboarding";

// Lazy load all other pages
const Home = lazy(() => import("./ui/pages/Home"));
const Dashboard = lazy(() => import("./ui/pages/Dashboard"));
const Profile = lazy(() => import("./ui/pages/Profile"));
const NewRequest = lazy(() => import("./ui/pages/NewRequest"));
// RequestFlow moved to _archive - /request now redirects to /request-view/freelancer
const RequestFlowSubscription = lazy(() => import("./ui/pages/RequestFlowSubscription"));

// Setup flows
const CasualSetup = lazy(() => import("./ui/pages/CasualSetup"));
const FreelancerSetup = lazy(() => import("./ui/pages/FreelancerSetup"));
const InformalSetup = lazy(() => import("./ui/pages/InformalSetup"));
const SubscriptionSetup = lazy(() => import("./ui/pages/SubscriptionSetup"));
const PhotographySetup = lazy(() => import("./ui/pages/PhotographySetup"));

// Preview & Edit flows
const FreelancerPreview = lazy(() => import("./ui/pages/FreelancerPreview"));
const FreelancerEdit = lazy(() => import("./ui/pages/FreelancerEdit"));
const SendSuccess = lazy(() => import("./ui/pages/SendSuccess"));
const InformalPreview = lazy(() => import("./ui/pages/InformalPreview"));
const InformalEdit = lazy(() => import("./ui/pages/InformalEdit"));
const CasualPreview = lazy(() => import("./ui/pages/CasualPreview"));
const CasualEdit = lazy(() => import("./ui/pages/CasualEdit"));
const PhotographyPreview = lazy(() => import("./ui/pages/PhotographyPreview"));
const PhotographyEdit = lazy(() => import("./ui/pages/PhotographyEdit"));

// Unified client-facing request view
const ClientRequestView = lazy(() => import("./ui/pages/ClientRequestView"));

// View Requests
const ViewRequests = lazy(() => import("./ui/pages/ViewRequests"));

// Clients
const ClientList = lazy(() => import("./ui/pages/ClientList"));
const ClientDetail = lazy(() => import("./ui/pages/ClientDetail"));

// Contracts
const Contracts = lazy(() => import("./ui/pages/Contracts"));

// Settings pages
const PaymentMethods = lazy(() => import("./ui/pages/PaymentMethods"));
const Taxes = lazy(() => import("./ui/pages/Taxes"));
const LoginSecurity = lazy(() => import("./ui/pages/LoginSecurity"));
const TransactionHistory = lazy(() => import("./ui/pages/TransactionHistory"));
const HelpSupport = lazy(() => import("./ui/pages/HelpSupport"));

// Activity pages
const AllActivity = lazy(() => import("./ui/pages/AllActivity"));
const FreelancerActivityDetail = lazy(() => import("./ui/pages/FreelancerActivityDetail"));
const InformalActivityDetail = lazy(() => import("./ui/pages/InformalActivityDetail"));
const CasualActivityDetail = lazy(() => import("./ui/pages/CasualActivityDetail"));
const SubscriptionActivityDetail = lazy(() => import("./ui/pages/SubscriptionActivityDetail"));

// Loading fallback
const PageLoader = () => (
  <div className="flex h-screen w-full items-center justify-center bg-white">
    <SpinnerGap size={32} className="text-neutral-400 animate-spin" />
  </div>
);

// Persistent shell layout - nav always visible at bottom
const MainLayout = () => (
  <div className="fixed inset-0 flex flex-col bg-white">
    {/* Content area - pages render here */}
    <div className="relative flex-1 overflow-hidden">
      <Outlet />
    </div>
    {/* Persistent bottom nav */}
    <BottomNav />
  </div>
);

function App() {
  return (
    <Router>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Routes WITHOUT nav (external/onboarding/full-screen experiences) */}
          <Route path="/" element={<OnboardingFlow />} />
          <Route path="/onboarding" element={<OnboardingFlow />} />
          <Route path="/request-view/:type" element={<ClientRequestView />} />
          <Route path="/request" element={<Navigate to="/request-view/freelancer" replace />} />
          <Route path="/request-subscription" element={<RequestFlowSubscription />} />

          {/* All routes WITH persistent nav */}
          <Route element={<MainLayout />}>
            <Route path="/home" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/new-request" element={<NewRequest />} />
            {/* Setup flows */}
            <Route path="/setup-casual" element={<CasualSetup />} />
            <Route path="/setup-freelancer" element={<FreelancerSetup />} />
            <Route path="/setup-informal" element={<InformalSetup />} />
            <Route path="/setup-subscription" element={<SubscriptionSetup />} />
            <Route path="/setup-photography" element={<PhotographySetup />} />
            {/* Preview & Edit flows */}
            <Route path="/freelancer-preview" element={<FreelancerPreview />} />
            <Route path="/freelancer-edit" element={<FreelancerEdit />} />
            <Route path="/send-success" element={<SendSuccess />} />
            <Route path="/informal-preview" element={<InformalPreview />} />
            <Route path="/informal-edit" element={<InformalEdit />} />
            <Route path="/casual-preview" element={<CasualPreview />} />
            <Route path="/casual-edit" element={<CasualEdit />} />
            <Route path="/photography-preview" element={<PhotographyPreview />} />
            <Route path="/photography-edit" element={<PhotographyEdit />} />
            {/* View Requests */}
            <Route path="/view-requests" element={<ViewRequests />} />
            {/* Clients */}
            <Route path="/clients" element={<ClientList />} />
            <Route path="/client/:id" element={<ClientDetail />} />
            {/* Contracts */}
            <Route path="/contracts" element={<Contracts />} />
            {/* Settings pages */}
            <Route path="/settings/payments" element={<PaymentMethods />} />
            <Route path="/settings/taxes" element={<Taxes />} />
            <Route path="/settings/security" element={<LoginSecurity />} />
            <Route path="/settings/history" element={<TransactionHistory />} />
            <Route path="/settings/help" element={<HelpSupport />} />
            {/* Activity pages */}
            <Route path="/all-activity" element={<AllActivity />} />
            <Route path="/activity/freelancer/:id" element={<FreelancerActivityDetail />} />
            <Route path="/activity/informal/:id" element={<InformalActivityDetail />} />
            <Route path="/activity/casual/:id" element={<CasualActivityDetail />} />
            <Route path="/activity/subscription/:id" element={<SubscriptionActivityDetail />} />
          </Route>
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
