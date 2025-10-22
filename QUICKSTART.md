# 🚀 Quick Start - 60 Second Setup

## Step 1: Install (30 seconds)

```bash
npm install
```

## Step 2: Run (5 seconds)

```bash
npm run dev
```

## Step 3: Open Browser (5 seconds)

Navigate to: **http://localhost:3000**

---

## ✅ What You Should See

1. **Risk Gauge** (left): Shows composite risk score
2. **Portfolio Form** (left): Sliders to configure your position
3. **Metrics Grid** (center): 6 cards showing:
   - Utilization Rate
   - mHYPER Peg Deviation
   - Loop Exposure
   - Funding Rate
   - TVL Change (24h)
   - Current TVL

## 🎯 First Actions

1. **Configure Portfolio**

   - Adjust "Total Portfolio Value" slider
   - Set "mHYPER Exposure" percentage
   - Choose "Vault Diversification" count

2. **Watch Metrics Update**

   - Check "Last Updated" timestamp in header
   - Metrics refresh every 60 seconds
   - Click "Refresh" for manual update

3. **Review Risk Score**
   - Green (0-29): Safe
   - Yellow (30-69): Caution
   - Red (70-100): Danger

## 🛠️ Common Commands

| Command           | What it does             |
| ----------------- | ------------------------ |
| `npm run dev`     | Start development server |
| `npm run build`   | Build for production     |
| `npm run preview` | Preview production build |
| `npm run lint`    | Check code quality       |

## 📱 Features to Explore

- **Dark Mode**: Automatically follows OS preference
- **Settings**: Click gear icon (⚙️) to adjust refresh interval
- **Alerts**: Notifications appear when thresholds breach
- **Historical Charts**: Mini sparklines show 24h trends
- **Mobile**: Fully responsive on phones/tablets

## 🐛 Quick Troubleshooting

**Metrics show "N/A"?**

- Normal on first load (wait 1-2 minutes)
- Some APIs may be rate-limited initially

**Port 3000 in use?**

```bash
npm run dev -- --port 3001
```

**Dependencies fail?**

```bash
rm -rf node_modules package-lock.json
npm install
```

## 📚 Learn More

- **Full Documentation**: [README.md](README.md)
- **Setup Guide**: [SETUP.md](SETUP.md)
- **Tech Spec**: [TECH_SPEC.md](TECH_SPEC.md)
- **Requirements**: [REQUIREMENT.md](REQUIREMENT.md)

## 🎉 You're Ready!

The dashboard is now monitoring mHYPER risk metrics in real-time.

**Pro Tip**: Keep the dashboard open in a browser tab for continuous monitoring. Historical data accumulates over time for better trend analysis.

---

**Need Help?** Check browser console (F12) for error messages or see full [README.md](README.md).
