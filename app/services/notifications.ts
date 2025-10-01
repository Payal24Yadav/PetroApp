import * as Notifications from "expo-notifications";
import axios from "axios";

// Backend URL
const API_URL = "http://192.168.1.14:5000/api/notifications";

export const registerForPushNotifications = async (userId: string): Promise<string | undefined> => {
  try {
    // Permissions (expo-notifications)
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      console.warn("Failed to get push token!");
      return;
    }

    // Get Expo Push Token
    const tokenData = await Notifications.getExpoPushTokenAsync();
    const expoPushToken = tokenData.data;
    console.log("Expo Push Token:", expoPushToken);

    // Send token to backend
    await axios.post(`${API_URL}/token`, {
      userId,
      token: expoPushToken,
    });

    return expoPushToken;
  } catch (err) {
    console.error("Error registering for notifications:", err);
  }
};
