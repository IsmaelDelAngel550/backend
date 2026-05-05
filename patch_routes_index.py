with open("src/routes/index.js", "r") as f:
    text = f.read()

if "report.routes" not in text:
    text = text.replace("const postRoutes = require('./post.routes');", "const postRoutes = require('./post.routes');\nconst reportRoutes = require('./report.routes');")
    text = text.replace("router.use('/posts', postRoutes);", "router.use('/posts', postRoutes);\nrouter.use('/reports', reportRoutes);")
    with open("src/routes/index.js", "w") as f:
        f.write(text)

