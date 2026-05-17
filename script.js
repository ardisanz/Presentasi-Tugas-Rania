document.addEventListener('DOMContentLoaded', () => {
    // --- Slide Navigation ---
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.progress-dot');
    const background = document.querySelector('.background');
    let currentSlide = 0;
    let isAnimating = false;

    function goToSlide(index) {
        if (isAnimating || index === currentSlide) return;
        isAnimating = true;

        // Remove active class from all
        slides.forEach((slide, i) => {
            if (i < index) {
                slide.className = 'slide previous';
            } else if (i > index) {
                slide.className = 'slide';
            }
        });

        // Add active to current
        slides[index].className = 'slide active';
        
        // Update dots
        dots.forEach(dot => dot.classList.remove('active'));
        if (dots[index]) dots[index].classList.add('active');

        // Parallax background
        background.style.transform = `scale(1.1) translate(${index * -2}%, ${index * -1}%)`;

        currentSlide = index;

        // Re-trigger typewriter animation
        const typewriters = slides[index].querySelectorAll('.type-writer');
        typewriters.forEach(tw => {
            tw.style.animation = 'none';
            tw.offsetHeight; /* trigger reflow */
            tw.style.animation = null; 
        });

        setTimeout(() => {
            isAnimating = false;
        }, 800); // match css transition duration
    }

    function nextSlide() {
        if (currentSlide < slides.length - 1) {
            goToSlide(currentSlide + 1);
        } else {
            // Loop back to start if at the end
            goToSlide(0);
        }
    }

    // Click anywhere to advance
    document.addEventListener('click', (e) => {
        // Prevent if clicking on interactive elements that shouldn't trigger slide change
        if (e.target.closest('.interactive-area') || e.target.closest('.image-frame')) {
            return;
        }
        nextSlide();
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'Space' || e.key === 'Enter') {
            nextSlide();
        } else if (e.key === 'ArrowLeft' && currentSlide > 0) {
            goToSlide(currentSlide - 1);
        }
    });

    // --- Custom Cursor & Mouse Tracking ---
    const cursor = document.querySelector('.cursor');
    const cursorFollower = document.querySelector('.cursor-follower');
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        cursor.style.left = mouseX + 'px';
        cursor.style.top = mouseY + 'px';
        
        // Add a slight delay for the follower
        setTimeout(() => {
            cursorFollower.style.left = mouseX + 'px';
            cursorFollower.style.top = mouseY + 'px';
        }, 50);
    });

    document.addEventListener('mousedown', () => {
        cursor.classList.add('click');
        cursorFollower.classList.add('click');
    });

    document.addEventListener('mouseup', () => {
        cursor.classList.remove('click');
        cursorFollower.classList.remove('click');
    });

    // Hover effects for links/interactive elements
    const interactives = document.querySelectorAll('.instruction, .progress-dot, .interactive-area, .image-frame');
    interactives.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorFollower.style.transform = 'translate(-50%, -50%) scale(1.5)';
            cursorFollower.style.backgroundColor = 'rgba(255, 117, 143, 0.2)';
        });
        el.addEventListener('mouseleave', () => {
            cursorFollower.style.transform = 'translate(-50%, -50%) scale(1)';
            cursorFollower.style.backgroundColor = 'transparent';
        });
    });

    // --- Pet Spawner ---
    const petArea = document.getElementById('pet-area');
    if (petArea) {
        petArea.addEventListener('click', (e) => {
            const pets = ['🐶', '🐱', '🐕', '🐈', '🐩', '🐾'];
            const pet = pets[Math.floor(Math.random() * pets.length)];
            
            const petEl = document.createElement('div');
            petEl.innerText = pet;
            petEl.style.position = 'absolute';
            
            // Calculate position relative to card
            const rect = petArea.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            petEl.style.left = x + 'px';
            petEl.style.top = y + 'px';
            petEl.style.fontSize = '2.5rem';
            petEl.style.pointerEvents = 'none';
            petEl.style.zIndex = '20';
            petEl.style.animation = 'float-away 2s ease-out forwards';
            
            petArea.appendChild(petEl);
            
            // Remove after animation
            setTimeout(() => {
                petEl.remove();
            }, 2000);
            
            // Small scale animation on card
            petArea.style.transform = `rotateY(0deg) rotateX(0deg) scale(0.98)`;
            setTimeout(() => {
                petArea.style.transform = '';
            }, 150);
        });
    }

    // --- 3D Tilt Effect on Glass Cards ---
    const cards = document.querySelectorAll('.tilt-element');
    
    document.addEventListener('mousemove', (e) => {
        if (!slides[currentSlide].querySelector('.tilt-element')) return;
        
        const card = slides[currentSlide].querySelector('.tilt-element');
        const xAxis = (window.innerWidth / 2 - e.pageX) / 50;
        const yAxis = (window.innerHeight / 2 - e.pageY) / 50;
        
        card.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
    });

    // Reset tilt on mouse out of window
    document.addEventListener('mouseleave', () => {
        cards.forEach(card => {
            card.style.transform = `rotateY(0deg) rotateX(0deg)`;
            card.style.transition = 'transform 0.5s ease';
        });
    });

    document.addEventListener('mouseenter', () => {
        cards.forEach(card => {
            card.style.transition = 'none';
        });
    });

    // --- Particle System ---
    const canvas = document.getElementById('particles');
    const ctx = canvas.getContext('2d');
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particlesArray = [];

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 3 + 0.5;
            this.speedX = Math.random() * 1 - 0.5;
            this.speedY = Math.random() * 1 - 0.5;
            this.color = `rgba(255, 255, 255, ${Math.random() * 0.5})`;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Bounce off edges
            if (this.x > canvas.width || this.x < 0) this.speedX = -this.speedX;
            if (this.y > canvas.height || this.y < 0) this.speedY = -this.speedY;

            // Mouse interaction (particles avoid cursor)
            const dx = mouseX - this.x;
            const dy = mouseY - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 120) {
                const forceDirectionX = dx / distance;
                const forceDirectionY = dy / distance;
                const force = (120 - distance) / 120;
                
                this.speedX -= forceDirectionX * force * 0.5;
                this.speedY -= forceDirectionY * force * 0.5;
            }
            
            // Apply slight friction to bring speed back to normal over time
            const maxSpeed = 1;
            const currentSpeed = Math.sqrt(this.speedX * this.speedX + this.speedY * this.speedY);
            if (currentSpeed > maxSpeed) {
                this.speedX *= 0.95;
                this.speedY *= 0.95;
            }
        }
        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function initParticles() {
        particlesArray = [];
        const numParticles = Math.floor(window.innerWidth * window.innerHeight / 15000); // responsive count
        for (let i = 0; i < numParticles; i++) {
            particlesArray.push(new Particle());
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
            particlesArray[i].draw();
        }
        
        // Draw connecting lines if close
        connectParticles();
        
        requestAnimationFrame(animateParticles);
    }

    function connectParticles() {
        let opacityValue = 1;
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                let distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x)) + 
                               ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
                if (distance < (canvas.width / 10) * (canvas.height / 10)) {
                    opacityValue = 1 - (distance / 20000);
                    ctx.strokeStyle = `rgba(255, 117, 143, ${opacityValue * 0.2})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initParticles();
    });

    initParticles();
    animateParticles();
});
