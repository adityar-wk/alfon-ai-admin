import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import OnboardingOverview from "./pages/OnboardingOverview";
import HotelPropertySetup from "./pages/HotelPropertySetup";
import WhatsAppPmsSetup from "./pages/WhatsAppPmsSetup";
import KnowledgeBaseSetup from "./pages/KnowledgeBaseSetup";
import StaffTeamManagement from "./pages/StaffTeamManagement";
import DepartmentsSetup from "./pages/DepartmentsSetup";
import DepartmentDetail from "./pages/DepartmentDetail";
import RoomsQrSetup from "./pages/RoomsQrSetup";
import CompensationSetup from "./pages/CompensationSetup";
import ComponentDesign from "./pages/ComponentDesign";
import AltPrototype from "./pages/AltPrototype";
import NotificationSettings from "./pages/NotificationSettings";
import GuestChats from "./pages/GuestChats";
import PreArrival from "./pages/PreArrival";
import GuestProfile from "./pages/GuestProfile";
import ActionItems from "./pages/ActionItems";
import AnticipatedNeeds from "./pages/AnticipatedNeeds";
import { GUESTS } from "./data/guests";
import LineStaff from "./pages/LineStaff";
import Team from "./pages/Team";
import RolesPermissions from "./pages/RolesPermissions";
import Analytics from "./pages/Analytics";
import Reports from "./pages/Reports";
import ActivityLogs from "./pages/ActivityLogs";
import DepartmentDashboard from "./pages/DepartmentDashboard";
import Tasks from "./pages/Tasks";
import Home from "./pages/Home";
import HousekeepingBoard from "./pages/HousekeepingBoard";
import HotelsList from "./pages/admin/HotelsList";
import AddHotel from "./pages/admin/AddHotel";
import HotelDetail from "./pages/admin/HotelDetail";
import SuperAdminSettings from "./pages/admin/SuperAdminSettings";
import SuperAdminMobile from "./pages/admin/SuperAdminMobile";
import DeptTemplates from "./pages/admin/DeptTemplates";
import DeptTemplateDetail from "./pages/admin/DeptTemplateDetail";
import Login from "./pages/Login";
import MySettings from "./pages/MySettings";

export const router = createBrowserRouter([
  { path: "/login", element: <Login /> },
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <Navigate to="/home" replace /> },
      { path: "/home", element: <Home /> },
      { path: "/onboarding", element: <OnboardingOverview /> },
      { path: "/onboarding/property", element: <HotelPropertySetup /> },
      { path: "/onboarding/whatsapp-pms", element: <WhatsAppPmsSetup /> },
      { path: "/onboarding/knowledge-base", element: <KnowledgeBaseSetup /> },
      { path: "/onboarding/staff", element: <StaffTeamManagement /> },
      { path: "/onboarding/roles", element: <Navigate to="/onboarding/staff" replace /> },
      { path: "/onboarding/sla", element: <Navigate to="/onboarding/departments" replace /> },
      { path: "/onboarding/departments", element: <DepartmentsSetup onboarding /> },
      { path: "/onboarding/rooms-qr", element: <RoomsQrSetup onboarding /> },
      { path: "/onboarding/compensation", element: <CompensationSetup /> },
      { path: "/onboarding/notifications", element: <NotificationSettings /> },
      { path: "/tasks", element: <Tasks /> },
      { path: "/team", element: <Team /> },
      { path: "/team/roles", element: <RolesPermissions /> },
      { path: "/housekeeping", element: <HousekeepingBoard /> },
      { path: "/pre-arrival", element: <PreArrival /> },
      { path: "/guests", element: <Navigate to={`/guests/${GUESTS[0].id}`} replace /> },
      { path: "/guest-chats", element: <GuestChats /> },
      { path: "/guests/:id", element: <GuestProfile /> },
      { path: "/action-items", element: <ActionItems /> },
      { path: "/anticipated-needs", element: <AnticipatedNeeds /> },
      { path: "/departments", element: <DepartmentsSetup /> },
      { path: "/departments/:slug", element: <DepartmentDetail /> },
      { path: "/settings/rooms-qr", element: <RoomsQrSetup /> },
      { path: "/analytics", element: <Analytics /> },
      { path: "/reports", element: <Reports /> },
      { path: "/activity-logs", element: <ActivityLogs /> },
      { path: "/department", element: <DepartmentDashboard /> },
      { path: "/my-settings", element: <MySettings /> },
      { path: "/line-staff", element: <LineStaff /> },
      { path: "/components", element: <ComponentDesign /> },
      { path: "/alt-prototype", element: <AltPrototype /> },
      { path: "/admin/hotels", element: <HotelsList /> },
      { path: "/admin/hotels/new", element: <AddHotel /> },
      { path: "/admin/hotels/:id", element: <HotelDetail /> },
      { path: "/admin/department-templates", element: <DeptTemplates /> },
      { path: "/admin/department-templates/:slug", element: <DeptTemplateDetail /> },
      { path: "/admin/settings", element: <SuperAdminSettings /> },
      { path: "/admin/mobile", element: <SuperAdminMobile /> },
      { path: "*", element: <Navigate to="/onboarding" replace /> },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, "") || "/" });
