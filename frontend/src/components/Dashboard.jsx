import React, { useEffect, useState } from "react";
import api from "../api";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Badge,
  Spinner,
  Alert,
} from "react-bootstrap";
import { useDispatch } from "react-redux";
import { logout } from "../redux/authSlice";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const res = await api.get("/dashboard");
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.detail || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem("idToken");
    navigate("/");
  };

  const user = data?.user || {};

  const getInitials = () => {
    if (user.name) return user.name.slice(0, 1).toUpperCase();
    if (user.email) return user.email.slice(0, 1).toUpperCase();
    return "U";
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f7f7ff 0%, #eef2ff 100%)",
        paddingTop: "40px",
        paddingBottom: "40px",
      }}
    >
      <Container>
        <Row className="justify-content-center">
          <Col lg={10} xl={8}>
            <Card
              className="shadow-lg border-0"
              style={{
                borderRadius: "24px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  background:
                    "linear-gradient(135deg, #6d5efc 0%, #8b5cf6 50%, #ec4899 100%)",
                  color: "white",
                  padding: "28px",
                }}
              >
                <Row className="align-items-center">
                  <Col md={8}>
                    <h2 className="mb-2 fw-bold">Dashboard</h2>
                    <p className="mb-0 opacity-75">
                      Welcome back to your secure Cognito profile
                    </p>
                  </Col>
                  <Col md={4} className="text-md-end mt-3 mt-md-0">
                    <Badge
                      bg="light"
                      text="dark"
                      className="px-3 py-2 rounded-pill"
                    >
                      Authenticated
                    </Badge>
                  </Col>
                </Row>
              </div>

              <Card.Body style={{ padding: "28px" }}>
                {loading ? (
                  <div className="text-center py-5">
                    <Spinner animation="border" role="status" />
                    <p className="mt-3 mb-0">Loading dashboard...</p>
                  </div>
                ) : error ? (
                  <Alert variant="danger" className="mb-0">
                    {error}
                  </Alert>
                ) : (
                  <>
                    <Row className="g-4">
                      <Col md={4}>
                        <Card
                          className="border-0 shadow-sm h-100 text-center"
                          style={{ borderRadius: "20px" }}
                        >
                          <Card.Body className="p-4">
                            <div
                              style={{
                                width: "88px",
                                height: "88px",
                                borderRadius: "50%",
                                margin: "0 auto 16px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "2rem",
                                fontWeight: "700",
                                color: "white",
                                background:
                                  "linear-gradient(135deg, #6366f1 0%, #ec4899 100%)",
                              }}
                            >
                              {getInitials()}
                            </div>
                            <h4 className="fw-bold mb-1">
                              {user.name || "User"}
                            </h4>
                            <p className="text-muted mb-2">
                              {user.email || "No email found"}
                            </p>
                            <Badge
                              bg="success"
                              className="px-3 py-2 rounded-pill"
                            >
                              Verified Account
                            </Badge>
                          </Card.Body>
                        </Card>
                      </Col>

                      <Col md={8}>
                        <Card
                          className="border-0 shadow-sm h-100"
                          style={{ borderRadius: "20px" }}
                        >
                          <Card.Body className="p-4">
                            <h5 className="fw-bold mb-4">Profile Details</h5>

                            <Row className="g-3">
                              <Col sm={6}>
                                <div
                                  className="p-3 rounded-4"
                                  style={{ background: "#f8fafc" }}
                                >
                                  <small className="text-muted d-block">
                                    Full Name
                                  </small>
                                  <strong>{user.name || "N/A"}</strong>
                                </div>
                              </Col>

                              <Col sm={6}>
                                <div
                                  className="p-3 rounded-4"
                                  style={{ background: "#f8fafc" }}
                                >
                                  <small className="text-muted d-block">
                                    Email
                                  </small>
                                  <strong>{user.email || "N/A"}</strong>
                                </div>
                              </Col>

                              <Col sm={6}>
                                <div
                                  className="p-3 rounded-4"
                                  style={{ background: "#f8fafc" }}
                                >
                                  <small className="text-muted d-block">
                                    Token Type
                                  </small>
                                  <strong>{user.token_use || "id"}</strong>
                                </div>
                              </Col>

                              <Col sm={6}>
                                <div
                                  className="p-3 rounded-4"
                                  style={{ background: "#f8fafc" }}
                                >
                                  <small className="text-muted d-block">
                                    Email Verified
                                  </small>
                                  <strong>
                                    {user.email_verified ? "Yes" : "No"}
                                  </strong>
                                </div>
                              </Col>
                            </Row>

                            <div
                              className="mt-4 p-3 rounded-4"
                              style={{ background: "#f8fafc" }}
                            >
                              <small className="text-muted d-block mb-1">
                                Cognito Subject ID
                              </small>
                              <code style={{ wordBreak: "break-all" }}>
                                {user.sub || "N/A"}
                              </code>
                            </div>
                          </Card.Body>
                        </Card>
                      </Col>
                    </Row>

                    <Card
                      className="border-0 shadow-sm mt-4"
                      style={{ borderRadius: "20px" }}
                    >
                      <Card.Body className="p-4">
                        <h5 className="fw-bold mb-3">Backend Message</h5>
                        <Alert variant="info" className="mb-0 rounded-4">
                          {data?.message || "Welcome to dashboard"}
                        </Alert>
                      </Card.Body>
                    </Card>

                    <div className="text-center mt-4">
                      <Button
                        onClick={handleLogout}
                        style={{
                          background:
                            "linear-gradient(135deg, #ff4d6d 0%, #ff758f 100%)",
                          border: "none",
                          padding: "12px 28px",
                          borderRadius: "14px",
                          fontWeight: "600",
                        }}
                      >
                        Logout
                      </Button>
                    </div>
                  </>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Dashboard;
