module.exports = {
    configureWebpack: {
      devServer: {
        clientLogLevel: 'warning',
        headers: { 'Access-Control-Allow-Origin': '*' },
        proxy: {
          '/api': {
            target: 'http://localhost:8080', // ⚠️ 请替换为你的后端服务器地址
            changeOrigin: true,
            onProxyReq: (proxyReq, req, res) => {
              if (req.method === 'POST' && req.body) {
                const contentLength = Buffer.byteLength(req.body, 'utf-8');
  
                proxyReq.setHeader('Content-Length', contentLength);
              }
            },
          },
        },
      },
    },
  };
  