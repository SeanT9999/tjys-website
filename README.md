# 听见有声官网（tjys.uyued.com）

听见有声跨平台个人有声书播放器官方静态站点，部署于 GitHub Pages。

## 页面结构

- `index.html`：产品主页（全端实机展示、互动播控演示、多源协议探索、长音频特性、双轨同步、客户端获取）
- `support.html`：服务器连接指南、WebDAV v1 加密同步配置、安装包校验与常见问题
- `privacy.html`：隐私政策（适用于 App Store 与全平台客户端）
- `404.html`：自定义 404 页面
- `CNAME`：绑定自定义域名 `tjys.uyued.com`

## 本地预览

```bash
python3 -m http.server 8765
```

浏览器打开 `http://127.0.0.1:8765/` 即可预览。
