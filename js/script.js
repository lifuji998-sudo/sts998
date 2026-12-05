window.addEventListener('load', function() {
    
    const canvas = document.getElementById('meteor-shower');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');

    let width, height;
    let stars = [];
    let meteors = [];
    let cards = []; // 扑克牌数组

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    // 1. 背景静态繁星
    for (let i = 0; i < 100; i++) {
        stars.push({
            x: Math.random() * width, y: Math.random() * height,
            radius: Math.random() * 1.2 + 0.3,
            alpha: Math.random(), speed: Math.random() * 0.02 + 0.005
        });
    }

    // 2. 流星雨 (已大幅调慢速度)
    class Meteor {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * width * 1.5;
            this.y = Math.random() * -height;
            this.length = Math.random() * 150 + 100;
            // 原来是 10-18，现在减慢到 3-7 之间
            this.speed = Math.random() * 4 + 3; 
            this.angle = Math.PI / 4 + (Math.random() * 0.1 - 0.05);
            this.opacity = 1;
            this.color = Math.random() > 0.5 ? '255, 255, 255' : '248, 181, 0'; 
        }
        update() {
            this.x -= Math.cos(this.angle) * this.speed;
            this.y += Math.sin(this.angle) * this.speed;
            this.opacity -= 0.003; // 透明度衰减变慢
            if (this.x < -this.length || this.y > height + this.length || this.opacity <= 0) {
                this.reset(); this.x = Math.random() * width * 1.5; this.y = -100; this.opacity = 1;
            }
        }
        draw() {
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x + Math.cos(this.angle) * this.length, this.y - Math.sin(this.angle) * this.length);
            let gradient = ctx.createLinearGradient(this.x, this.y, this.x + Math.cos(this.angle) * this.length, this.y - Math.sin(this.angle) * this.length);
            gradient.addColorStop(0, `rgba(${this.color}, ${this.opacity})`);
            gradient.addColorStop(1, 'transparent');
            ctx.strokeStyle = gradient; ctx.lineWidth = 1.5; ctx.stroke();
        }
    }
    for (let i = 0; i < 4; i++) { let m = new Meteor(); m.x = Math.random() * width; m.y = Math.random() * height - height; meteors.push(m); }

    // 3. 扑克牌黑红梅方 (慢速飘动)
    class PokerCard {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * width;
            this.y = height + Math.random() * height; // 从屏幕下方开始
            this.speedY = Math.random() * 0.3 + 0.1; // 极慢的上升速度
            this.speedX = (Math.random() - 0.5) * 0.1; // 极慢的左右漂移
            this.size = Math.random() * 15 + 15;
            this.opacity = Math.random() * 0.15 + 0.05; // 半透明，不抢主视觉
            this.rotation = Math.random() * Math.PI * 2;
            this.rotSpeed = (Math.random() - 0.5) * 0.005; // 极慢的旋转
            this.type = Math.floor(Math.random() * 4); // 0:黑桃, 1:红桃, 2:梅花, 3:方块
        }
        update() {
            this.y -= this.speedY;
            this.x += this.speedX;
            this.rotation += this.rotSpeed;
            // 如果飞出屏幕顶部，重置回底部
            if (this.y < -50) this.reset();
        }
        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            ctx.globalAlpha = this.opacity;
            ctx.font = `${this.size}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            
            // 黑红颜色
            if (this.type === 0) { ctx.fillStyle = '#ffffff'; ctx.fillText('♠', 0, 0); } // 黑桃(用白色以便在暗背景显示)
            else if (this.type === 1) { ctx.fillStyle = '#ff3333'; ctx.fillText('♥', 0, 0); } // 红桃
            else if (this.type === 2) { ctx.fillStyle = '#ffffff'; ctx.fillText('♣', 0, 0); } // 梅花(白色)
            else { ctx.fillStyle = '#ff3333'; ctx.fillText('♦', 0, 0); } // 方块(红色)
            
            ctx.restore();
        }
    }
    for (let i = 0; i < 30; i++) { cards.push(new PokerCard()); } // 30张扑克牌

    // 动画循环
    function animate() {
        ctx.clearRect(0, 0, width, height);

        // 画星星
        stars.forEach(star => {
            star.alpha += star.speed;
            if (star.alpha > 1 || star.alpha < 0) star.speed *= -1;
            ctx.beginPath(); ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.abs(star.alpha)})`; ctx.fill();
        });

        // 画流星
        meteors.forEach(meteor => { meteor.update(); meteor.draw(); });

        // 画扑克牌
        cards.forEach(card => { card.update(); card.draw(); });

        requestAnimationFrame(animate);
    }
    animate();


    // 4. 左侧实时列表无缝滚动
    const liveList = document.getElementById('live-list');
    if (liveList) {
        liveList.innerHTML += liveList.innerHTML; 
        let scrollPos = 0;
        function scrollLiveList() {
            scrollPos += 0.5; // 滚动速度
            liveList.style.transform = `translateY(-${scrollPos}px)`;
            if (scrollPos >= liveList.scrollHeight / 2) { scrollPos = 0; }
            requestAnimationFrame(scrollLiveList);
        }
        scrollLiveList();
    }
});