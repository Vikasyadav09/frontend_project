import { CognitoUserPool } from "amazon-cognito-identity-js";

export const poolData = {
  UserPoolId: "ap-south-1_p16FueU4k",
  ClientId: "17kncji16g3ekc64bl14sgtk78"
};

export const userPool = new CognitoUserPool(poolData);