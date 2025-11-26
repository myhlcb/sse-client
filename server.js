// server.js
const express = require('express');
const { spawn } = require('child_process');
const cors = require('cors');
const app = express();
app.use(cors());
const PORT = 3000;

// 简单存一下当前的 SSE 连接（只做 demo，不考虑多用户多任务）
let sseClient = null;

// SSE 日志流接口
app.get('/logs', (req, res) => {
  // 设置 SSE 头
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  // 立即发送一条“连接成功”的消息
  res.write(
    `data: ${JSON.stringify({
      type: 'info',
      message: 'Connected to log stream',
    })}\n\n`,
  );

  sseClient = res;

  // 断开连接时清理
  req.on('close', () => {
    sseClient = null;
  });
});

// 启动构建任务接口（前端点击按钮触发）
app.post('/build', (req, res) => {
  // 这里用一个假命令模拟构建过程
  // 你可以换成：spawn('npm', ['run', 'build'], { cwd: '/your/project' })
  const child = spawn('node', ['fake-build.js']);

  if (!sseClient) {
    console.log('No SSE client connected, but build is started.');
  } else {
    sseClient.write(
      `data: ${JSON.stringify({
        type: 'info',
        message: 'Build started...',
      })}\n\n`,
    );
  }

  child.stdout.on('data', (chunk) => {
    const text = chunk.toString();
    console.log('[BUILD STDOUT]', text.trim());

    if (sseClient) {
      sseClient.write(
        `data: ${JSON.stringify({ type: 'log', message: text })}\n\n`,
      );
    }
  });

  child.stderr.on('data', (chunk) => {
    const text = chunk.toString();
    console.error('[BUILD STDERR]', text.trim());

    if (sseClient) {
      sseClient.write(
        `data: ${JSON.stringify({ type: 'error', message: text })}\n\n`,
      );
    }
  });

  child.on('close', (code) => {
    const msg = `Build finished with code ${code}`;
    console.log(msg);

    if (sseClient) {
      sseClient.write(
        `data: ${JSON.stringify({ type: 'done', message: msg })}\n\n`,
      );
    }
  });

  // 立即返回 HTTP 响应，告诉前端“构建已启动”
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
