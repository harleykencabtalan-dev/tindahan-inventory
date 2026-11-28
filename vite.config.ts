import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function localScanReceiptPlugin(geminiApiKey: string): Plugin {
  return {
    name: 'local-scan-receipt-api',
    configureServer(server) {
      server.middlewares.use('/api/scan-receipt', (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }

        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer) => chunks.push(chunk));
        req.on('end', async () => {
          try {
            const rawText = Buffer.concat(chunks).toString('utf8');
            const parsedBody = rawText ? JSON.parse(rawText) : {};
            const mod = (await server.ssrLoadModule('/api/scan-receipt.ts')) as {
              handleScanReceipt: (
                body: Record<string, unknown>,
                authHeader: string | null,
                apiKey?: string
              ) => Promise<{ status: number; body: Record<string, unknown> }>;
            };
            const authHeader =
              typeof req.headers.authorization === 'string' ? req.headers.authorization : null;
            const result = await mod.handleScanReceipt(parsedBody, authHeader, geminiApiKey);
            res.statusCode = result.status;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(result.body));
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: err instanceof Error ? err.message : 'Local receipt scan failed.',
              })
            );
          }
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss(), localScanReceiptPlugin(env.GEMINI_API_KEY || '')],
  };
});
