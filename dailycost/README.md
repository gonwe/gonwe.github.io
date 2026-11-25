# 日均 DailyCost
轻量个人物品日均成本管理。纯 HTML/CSS/JavaScript，零依赖，无后端。

直接打开 index.html，或运行 `python3 -m http.server 8080` 后访问 http://localhost:8080 。也可部署到任意静态网站托管平台。

- 新增、编辑、删除物品；分类、搜索、排序
- 总购入金额、总日均成本、持有天数
- 持有天数按本地日历计算，购买当天为第 1 天；总日均成本是各物品日均成本之和
- LocalStorage 本地存储；JSON 导入（覆盖前确认）与导出
- 数据不会自动跨设备同步，请定期备份。建议使用 HTTP/HTTPS 而不是 file://，各浏览器对本地文件存储行为可能不同。