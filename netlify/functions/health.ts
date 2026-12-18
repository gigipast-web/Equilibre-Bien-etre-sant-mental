export default async (): Promise<Response> => {
  return Response.json({
    status: 'ok',
    hasGeminiKey: !!process.env.GEMINI_API_KEY,
  });
};
