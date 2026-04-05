// TigerExperience class manages the scrollytelling interaction
class TigerExperience {
  constructor() {
    this.totalFrames = 242;
    this.images = [];
    this.currentFrame = { frame: 0 };
    
    // Canvases
    this.tigerCanvas = document.getElementById('tiger-canvas');
    this.tigerContext = this.tigerCanvas.getContext('2d');
    
    this.ambientCanvas = document.getElementById('ambient-canvas');
    this.ambientContext = this.ambientCanvas.getContext('2d');

    // Make sure we have canvases before proceeding
    if (!this.tigerCanvas || !this.ambientCanvas) return;

    this.tigerCanvas.width = window.innerWidth;
    this.tigerCanvas.height = window.innerHeight;
    this.ambientCanvas.width = window.innerWidth;
    this.ambientCanvas.height = window.innerHeight;

    this.init();
  }

  getFramePattern(index) {
    // ezgif-frame-001.jpg
    const paddedIndex = index.toString().padStart(3, '0');
    return `assets/Nike tiger images/ezgif-frame-${paddedIndex}.jpg`;
  }

  preloadImages() {
    for (let i = 1; i <= this.totalFrames; i++) {
      const img = new Image();
      img.src = this.getFramePattern(i);
      this.images.push(img);
    }
  }

  render(index) {
    if (!this.images[index]) return;
    
    const img = this.images[index];

    // Ensure image is loaded before drawing
    if (img.complete) {
      this.drawToCanvases(img);
    } else {
      img.onload = () => this.drawToCanvases(img);
    }
  }

  drawToCanvases(img) {
    // Optimization to clear using dimensions
    const w = this.tigerCanvas.width;
    const h = this.tigerCanvas.height;

    // Clear both
    this.tigerContext.clearRect(0, 0, w, h);
    this.ambientContext.clearRect(0, 0, w, h);

    // Foreground canvas (object-fit: contain logic)
    const imgRatio = img.width / img.height;
    const canvasRatio = w / h;
    
    let drawW, drawH, drawX, drawY;

    if (canvasRatio > imgRatio) {
      drawH = h;
      drawW = h * imgRatio;
      drawX = (w - drawW) / 2;
      drawY = 0;
    } else {
      drawW = w;
      drawH = w / imgRatio;
      drawX = 0;
      drawY = (h - drawH) / 2;
    }

    this.tigerContext.drawImage(img, drawX, drawY, drawW, drawH);

    // Background ambient canvas (object-fit: cover logic)
    let coverW, coverH, coverX, coverY;

    if (canvasRatio > imgRatio) {
      coverW = w;
      coverH = w / imgRatio;
      coverX = 0;
      coverY = (h - coverH) / 2;
    } else {
      coverH = h;
      coverW = h * imgRatio;
      coverX = (w - coverW) / 2;
      coverY = 0;
    }

    this.ambientContext.drawImage(img, coverX, coverY, coverW, coverH);
  }

  onResize() {
    this.tigerCanvas.width = window.innerWidth;
    this.tigerCanvas.height = window.innerHeight;
    this.ambientCanvas.width = window.innerWidth;
    this.ambientCanvas.height = window.innerHeight;
    
    // Re-render current frame on resize
    this.render(Math.round(this.currentFrame.frame));
  }

  init() {
    this.preloadImages();

    // Debounced Resize
    window.addEventListener('resize', () => {
      clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => this.onResize(), 100);
    });

    // Render first frame immediately once loaded
    const firstImg = new Image();
    firstImg.src = this.getFramePattern(1);
    firstImg.onload = () => {
      this.render(0); // images array is zero-indexed, represent frame 1
    };

    // ScrollTrigger setup
    gsap.to(this.currentFrame, {
      frame: this.totalFrames - 1,
      ease: 'none',
      scrollTrigger: {
        trigger: '#tiger-wrapper',
        start: 'top top',
        end: 'bottom bottom', // Ends based on the 800vh height
        scrub: 2, // Extra smooth scrub lag
      },
      onUpdate: () => {
        requestAnimationFrame(() => {
          this.render(Math.round(this.currentFrame.frame));
        });
      }
    });
  }
}

// Initialize Lenis for buttery smooth scrolling
const lenis = new Lenis({
  duration: 1.8,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // standard ease-out
  direction: 'vertical',
  gestureDirection: 'vertical',
  smooth: true,
  mouseMultiplier: 1,
  smoothTouch: false,
  touchMultiplier: 2,
  infinite: false,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

// Sync GSAP with Lenis
gsap.ticker.add((time)=>{
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0, 0);

// Initialize Experience when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new TigerExperience();

  // Carousel Navigation Logic
  setupCarousel();
});

function setupCarousel() {
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const carousel = document.getElementById('carousel');
  
  if (!prevBtn || !nextBtn || !carousel) return;

  const cardWidth = carousel.querySelector('.product-card').offsetWidth;
  const gap = 24; // 1.5rem gap

  prevBtn.addEventListener('click', () => {
    carousel.scrollBy({ left: -(cardWidth + gap), behavior: 'smooth' });
  });

  nextBtn.addEventListener('click', () => {
    carousel.scrollBy({ left: (cardWidth + gap), behavior: 'smooth' });
  });
}
