const fs = require('fs');
const path = require('path');

function fixColors(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      fixColors(fullPath);
    } else if (fullPath.endsWith('.tsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      const original = content;
      
      const replacements = [
        { regex: /bg-\[#08090c\]/g, replacement: 'bg-background' },
        { regex: /bg-\[#0c0d12\]/g, replacement: 'bg-card' },
        { regex: /bg-\[#111216\]/g, replacement: 'bg-secondary' },
        { regex: /bg-\[#1c1e27\]/g, replacement: 'bg-border' },
        { regex: /border-\[#1c1e27\]/g, replacement: 'border-border' },
        { regex: /border-\[#1a1c23\]/g, replacement: 'border-border' },
        { regex: /border-\[#2a2c38\]/g, replacement: 'border-border' },
        { regex: /border-\[#2d303b\]/g, replacement: 'border-border' },
        { regex: /text-\[#f3f4f6\]/g, replacement: 'text-foreground' },
        { regex: /text-\[#8a8f98\]/g, replacement: 'text-muted-foreground' },
        { regex: /text-\[#6a6f78\]/g, replacement: 'text-muted-foreground' },
        { regex: /bg-white\/5/g, replacement: 'bg-black/5 dark:bg-white/5' },
        { regex: /hover:bg-white\/5/g, replacement: 'hover:bg-black/5 dark:hover:bg-white/5' },
        { regex: /text-white/g, replacement: 'text-foreground' },
        { regex: /bg-\[#10b981\]\/15/g, replacement: 'bg-primary/15' },
        { regex: /bg-\[#10b981\]\/5/g, replacement: 'bg-primary/5' },
        { regex: /text-\[#10b981\]/g, replacement: 'text-primary' },
        { regex: /bg-\[#10b981\]/g, replacement: 'bg-primary' },
        { regex: /border-\[#10b981\]/g, replacement: 'border-primary' }
      ];
      
      for (const { regex, replacement } of replacements) {
        content = content.replace(regex, replacement);
      }
      
      if (content !== original) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Fixed colors in ${fullPath}`);
      }
    }
  }
}

fixColors('./src/app/dashboard');
