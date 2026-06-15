import React from "react";
import { Layout, Menu, Typography, theme } from "antd";
import {
  CalendarOutlined,
  TeamOutlined,
  SettingOutlined,
  CalendarTwoTone,
} from "@ant-design/icons";
import { Outlet, useNavigate, useLocation } from "react-router";

const { Header, Content, Sider } = Layout;
const { Title } = Typography;

const RootLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // 定義左側選單的項目與路由對照
  const menuItems = [
    {
      key: "/",
      icon: <CalendarOutlined />,
      label: "門診自動排班",
    },
    {
      key: "/doctors",
      icon: <TeamOutlined />,
      label: "醫師管理",
    },
    {
      key: "/leave",
      icon: <CalendarTwoTone />,
      label: "請假管理",
    },
    {
      key: "/timeslots",
      icon: <SettingOutlined />,
      label: "常態診表範本",
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {/* 左側導覽列 */}
      <Sider breakpoint="lg" collapsedWidth="0">
        <div
          style={{
            height: 32,
            margin: 16,
            background: "rgba(255, 255, 255, 0.2)",
            borderRadius: 6,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span style={{ color: "#fff", fontWeight: "bold", fontSize: 14 }}>
            ClinicSchedule
          </span>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={(info) => navigate(info.key)} // 點擊時流暢切換路由
        />
      </Sider>

      {/* 右側主內容區 */}
      <Layout>
        <Header
          style={{
            padding: "0 24px",
            background: colorBgContainer,
            display: "flex",
            alignItems: "center",
          }}
        >
          <Title level={4} style={{ margin: 0 }}>
            眼科智慧門診排班系統 (OphthaPlan)
          </Title>
        </Header>

        <Content style={{ margin: "24px 16px 0" }}>
          <div
            style={{
              padding: 24,
              minHeight: 360,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            {/* 💡 關鍵點：子路由的畫面會在這裡被渲染 */}
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default RootLayout;
