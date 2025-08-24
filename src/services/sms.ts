import Twilio from 'twilio';

let twilioClient: Twilio.Twilio | null = null;

function getClient(): Twilio.Twilio {
  if (twilioClient) {
    return twilioClient;
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;

  if (!accountSid || !authToken) {
    throw new Error('Twilio credentials are not configured in environment variables.');
  }

  twilioClient = new Twilio.Twilio(accountSid, authToken);
  return twilioClient;
}

export async function sendSms(to: string, body: string) {
  const client = getClient();
  const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID;

  if (!messagingServiceSid) {
    throw new Error('Twilio Messaging Service SID is not configured.');
  }

  try {
    const message = await client.messages.create({
      body,
      messagingServiceSid,
      to,
    });
    console.log(`SMS sent successfully. SID: ${message.sid}`);
    return message;
  } catch (error) {
    console.error('Error sending SMS via Twilio:', error);
    throw error;
  }
}
