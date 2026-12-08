---
description: Safe Git Pull and Push Workflow
---

This workflow ensures your local work is safely committed or stashed before fetching the latest changes from the remote repository, resolving any potential conflicts locally before pushing.

### 1. Check Current Status
Run `git status` to see if you have any uncommitted changes.

### 2. Save Your Work (Commit or Stash)
If you have changes, either commit them (if they are ready) or stash them.

#### Option A: Commit Changes
```bash
git add .
git commit -m "Your descriptive commit message"
```

#### Option B: Stash Changes (Temporary Save)
// turbo
```bash
git stash
```

### 3. Fetch and Pull Latest Changes
Pulling with `--rebase` is often safer as it keeps your commits on top of the remote changes, leading to a cleaner history.

// turbo
```bash
git pull origin main --rebase
```

### 4. Resolve Any Conflicts
If there are conflicts, Git will pause. Open the files with conflicts, resolve them, then:
```bash
git add <resolved-files>
git rebase --continue
```

### 5. Re-apply Stashed Changes (if you stashed in Step 2)
// turbo
```bash
git stash pop
```

### 6. Run Your Tests
Ensure everything still works after the sync.

### 7. Push Your Changes
// turbo
```bash
git push origin main
```
