import re

files_to_patch = [
    ("src/routes/post.routes.js", "router.post('/', uploadPostImage, PostController.create);"),
    ("src/routes/market_product.routes.js", "router.post('/', uploadMarketImage, MarketProductController.create);"),
    ("src/routes/community.routes.js", "router.post('/:id/posts', uploadCommunityImage, CommunityController.createPost);"),
    ("src/routes/community.routes.js", "router.post('/:id/files', uploadCommunityFile, CommunityExtrasController.createFile);"),
]

for filepath, search_str in files_to_patch:
    with open(filepath, "r") as f:
        content = f.read()
    
    if "const checkPenalty =" not in content:
        content = "const checkPenalty = require('../middlewares/penalty.middleware');\n" + content
        
    replace_str = search_str.replace("upload", "checkPenalty, upload")
    content = content.replace(search_str, replace_str)
    
    with open(filepath, "w") as f:
        f.write(content)

