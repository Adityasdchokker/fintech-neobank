# Quick GitHub Commands

## One-Time Setup

```bash
cd D:\fintech-neobank

# 1. Create repository on GitHub first (via web interface)
# Repository name: fintech-neobank

# 2. Add remote
git remote add origin https://github.com/Adityasdchokker/fintech-neobank.git

# 3. Push to GitHub
git branch -M main
git push -u origin main
```

## If Authentication Fails

### Option 1: Use Personal Access Token
1. GitHub → Settings → Developer settings → Personal access tokens
2. Generate new token (classic)
3. Select scopes: `repo`
4. Copy token
5. Use token as password when pushing

### Option 2: Use SSH
```bash
# Change remote to SSH
git remote set-url origin git@github.com:Adityasdchokker/fintech-neobank.git

# Push
git push -u origin main
```

## Future Updates

```bash
git add .
git commit -m "Update: description of changes"
git push
```

---

**Your repository will be live at:**
`https://github.com/Adityasdchokker/fintech-neobank`

