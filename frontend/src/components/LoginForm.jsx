import React, { useState } from "react";
import { Form, Button, Container, Alert, Card } from "react-bootstrap";
import { CognitoUser, AuthenticationDetails } from "amazon-cognito-identity-js";
import { userPool } from "../cognitoConfig";
import { useDispatch } from "react-redux";
import { setUser, setError } from "../redux/authSlice";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

const LoginForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    const user = new CognitoUser({
      Username: email,
      Pool: userPool,
    });

    const authDetails = new AuthenticationDetails({
      Username: email,
      Password: password,
    });

    user.authenticateUser(authDetails, {
      onSuccess: (session) => {
        const token = session.getIdToken().getJwtToken();
        const payload = session.getIdToken().payload;

        localStorage.setItem("idToken", token);
        dispatch(setUser({ user: payload, token }));

        navigate("/dashboard");
      },
      onFailure: (err) => {
        setMessage(err.message);
        dispatch(setError(err.message));
      },
    });
  };

  return (
    <Container className="d-flex justify-content-center vh-100 align-items-center">
      <Card style={{ width: "400px" }} className="p-4 shadow">
        <h2 className="text-center mb-3">Login</h2>

        {message && <Alert variant="danger">{message}</Alert>}

        <Form onSubmit={handleLogin}>
          <Form.Group className="mb-3">
            <Form.Control
              type="email"
              placeholder="Email"
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Control
              type="password"
              placeholder="Password"
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Form.Group>

          <Button type="submit" className="w-100">
            Login
          </Button>
        </Form>

        <div className="text-center mt-3">
          <Link to="/signup">Create Account</Link>
        </div>
        <div className="text-centre mt-2">
          <Link to="/forgot-password">Forgot Password?</Link>
        </div>
      </Card>
    </Container>
  );
};

export default LoginForm;
