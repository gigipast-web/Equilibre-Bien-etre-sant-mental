export default async (): Promise<Response> => {
  return Response.json({
    status: 'ok',
    hasGeminiKey: !!process.env.GEMINI_API_KEY,
    liveVoiceSupported: false,
    playVerificationConfigured: !!process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON,
  });
};
