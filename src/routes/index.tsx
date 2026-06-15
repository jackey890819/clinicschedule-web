import { createBrowserRouter } from "react-router";
import RootLayout from "./rootLayout";
import ScheduleCanvasPage from "../pages/schedule/ScheduleCanvasPage";
import DoctorManagementPage from "../pages/doctor/DoctorManagementPage";
import LeaveManagementPage from "../pages/leave/LeaveManagementPage";
import TimeSlotTemplatePage from "../pages/timeslot/TimeSlotTemplatePage";
import { doctorLoader, leaveLoader, scheduleLoader, timeSlotLoader } from "./loaders";

// 💡 建立企業級 Data Mode 路由表
export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />, // 總外殼作為父路由
    children: [
      {
        index: true, // 預設首頁
        element: <ScheduleCanvasPage />,
        loader: scheduleLoader,
      },
      {
        path: "doctors",
        element: <DoctorManagementPage />,
        loader: doctorLoader,
      },
      {
        path: "leave",
        element: <LeaveManagementPage />,
        loader: leaveLoader,
      },
      {
        path: "timeslots",
        element: <TimeSlotTemplatePage />,
        loader: timeSlotLoader,
      },
    ],
  },
]);
