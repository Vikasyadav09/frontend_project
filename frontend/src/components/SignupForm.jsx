import React, { useState } from "react";
import { Form, Button, Container, Alert, Card } from "react-bootstrap";
import { CognitoUser, AuthenticationDetails } from "amazon-cognito-identity-js";
import { userPool } from "../cognitoConfig"; // ✅ FIXED PATH
import { useDispatch } from "react-redux";
import { setUser, setError } from "../redux/authSlice";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

const SignupForm = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // ---------------------------
  // STEP 1: SIGNUP
  // ---------------------------
  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      await new Promise((resolve, reject) => {
        userPool.signUp(
          email,
          password,
          [{ Name: "name", Value: name }],
          null,
          (err, result) => {
            if (err) reject(err);
            else resolve(result.user);
          },
        );
      });

      setShowOtpScreen(true);
      setMessage("Signup successful! OTP sent to your email.");
    } catch (err) {
      const errorMsg = err.message || "Signup failed.";
      setMessage(errorMsg);
      dispatch(setError(errorMsg));
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------
  // STEP 2: VERIFY OTP
  // ---------------------------
  const handleConfirmOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const user = new CognitoUser({
      Username: email,
      Pool: userPool,
    });

    try {
      // OTP Verify
      await new Promise((resolve, reject) => {
        user.confirmRegistration(otp, true, (err, result) => {
          if (err) reject(err);
          else resolve(result);
        });
      });

      setMessage("OTP verified! Logging in...");

      // Auto Login
      const authDetails = new AuthenticationDetails({
        Username: email,
        Password: password,
      });

      const session = await new Promise((resolve, reject) => {
        user.authenticateUser(authDetails, {
          onSuccess: resolve,
          onFailure: reject,
        });
      });

      const idToken = session.getIdToken().getJwtToken();
      const payload = session.getIdToken().payload;

      // Save token
      localStorage.setItem("idToken", idToken);

      // Backend register
      await api.post(
        "/user-register",
        {},
        {
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        },
      );

      // Redux save
      dispatch(setUser({ user: payload, token: idToken }));

      navigate("/dashboard");
    } catch (err) {
      const errorMsg = err.message || "Verification failed";
      setMessage(errorMsg);
      dispatch(setError(errorMsg));
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------
  // RESEND OTP
  // ---------------------------
  const handleResendOtp = () => {
    const user = new CognitoUser({
      Username: email,
      Pool: userPool,
    });

    user.resendConfirmationCode((err) => {
      if (err) {
        const errorMsg = err.message || "Failed to resend OTP";
        setMessage(errorMsg);
        dispatch(setError(errorMsg));
      } else {
        setMessage("OTP resent! Check your email.");
      }
    });
  };

  return (
    <Container className="d-flex justify-content-center align-items-center vh-100">
      <Card style={{ width: "400px" }} className="p-4 shadow">
        <h2 className="mb-4 text-center">Signup</h2>

        {message && (
          <Alert
            variant={
              message.includes("successful") || message.includes("OTP")
                ? "success"
                : "danger"
            }
          >
            {message}
          </Alert>
        )}

        {!showOtpScreen ? (
          <Form onSubmit={handleSignup}>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </Form.Group>

            <Button type="submit" disabled={loading} className="w-100">
              {loading ? "Signing up..." : "Signup"}
            </Button>
          </Form>
        ) : (
          <Form onSubmit={handleConfirmOtp}>
            <Form.Group className="mb-3">
              <Form.Label>Enter OTP</Form.Label>
              <Form.Control
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </Form.Group>

            <Button type="submit" disabled={loading} className="w-100">
              {loading ? "Verifying..." : "Verify OTP"}
            </Button>

            <div className="mt-3 text-center">
              <Button
                variant="link"
                disabled={loading}
                onClick={handleResendOtp}
              >
                Resend OTP
              </Button>
            </div>
          </Form>
        )}

        <div className="mt-3 text-center">
          <Link to="/">Already have an account? Login</Link>
        </div>
      </Card>
    </Container>
  );
};

export default SignupForm; //
