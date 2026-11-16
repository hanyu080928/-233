# 毕业升学助手

面向毕业生的智能升学规划网站:填写一次背景,生成「选校 + 奖学金匹配 + 申请时间线」方案,并提供 AI 顾问答疑。

## 功能
- **智能择校**:按专业、GPA、语言、预算、意向国家,给出 冲刺 / 匹配 / 保底 三档推荐与理由
- **奖学金匹配**:逐条列出已满足 / 不满足 / 未知的条件
- **申请时间线**:按截止日期倒排任务,可导出 `.ics` 到日历
- **AI 顾问**:基于用户档案与系统结果回答(Claude API);未配置 Key 时自动降级为规则型建议
- 学校库 / 专业与科目 / 奖学金库 浏览与收藏

## 本地运行
```bash
npm install
npm start        # http://localhost:3000
npm test
```
可选:`export ANTHROPIC_API_KEY=...` 启用 AI。

## 部署到 Render
1. Render → New → **Blueprint**,选择本仓库(读取 `render.yaml`)
2. 在服务的 Environment 中填写 `ANTHROPIC_API_KEY`(不要提交到仓库)
3. 免费版闲置会休眠,首次访问约需 50 秒;答辩前建议改为 `starter` 套餐

## 结构
- `server/` Express 后端:`match.js`(规则匹配/时间线)、`ai.js`(AI 与降级)、`data.js`(数据)
- `public/` 前端静态页面
- `test/` 单元测试

> 数据为整理的参考信息,录取难度与费用为概略估计,申请前请以官网为准。
