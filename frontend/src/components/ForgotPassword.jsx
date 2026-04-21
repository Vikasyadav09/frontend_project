import React, { useState } from "react";
import { Form, Button, Container, Card, Alert } from "react-bootstrap";
import { CognitoUser } from "amazon-cognito-identity-js";
import { userPool } from "../cognitoConfig";
import { Link } from "react-router-dom";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");

  // STEP 1: SEND OTP
  const handleSendOtp = (e) => {
    e.preventDefault();

    const user = new CognitoUser({
      Username: email,
      Pool: userPool,
    });

    user.forgotPassword({
      onSuccess: () => {
        setMessage("OTP sent to your email");
        setStep(2);
      },
      onFailure: (err) => {
        setMessage(err.message);
      },
    });
  };

  // STEP 2: CONFIRM PASSWORD
  const handleResetPassword = (e) => {
    e.preventDefault();

    const user = new CognitoUser({
      Username: email,
      Pool: userPool,
    });

    user.confirmPassword(otp, newPassword, {
      onSuccess: () => {
        setMessage("Password reset successful! Now login.");
        setStep(1);
      },
      onFailure: (err) => {
        setMessage(err.message);
      },
    });
  };

  return (
    <Container className="d-flex justify-content-center vh-100 align-items-center">
      <Card style={{ width: "400px" }} className="p-4 shadow">
        <h3 className="text-center mb-3">Reset Password</h3>

        {message && <Alert variant="info">{message}</Alert>}

        {step === 1 ? (
          <Form onSubmit={handleSendOtp}>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                placeholder="Enter your email"
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Form.Group>

            <Button type="submit" className="w-100">
              Send OTP
            </Button>
          </Form>
        ) : (
          <Form onSubmit={handleResetPassword}>
            <Form.Group className="mb-3">
              <Form.Label>OTP</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter OTP"
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>New Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Enter new password"
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </Form.Group>

            <Button type="submit" className="w-100">
              Reset Password
            </Button>
          </Form>
        )}

        <div className="text-center mt-3">
          <Link to="/">Back to Login</Link>
        </div>
      </Card>
    </Container>
  );
};

export default ForgotPassword;
