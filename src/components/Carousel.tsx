// src/components/Carousel.tsx
import { h } from "preact";

import "./Carousel.css";
import banner1 from "../assets/carosel/1.jpg";
import banner2 from "../assets/carosel/2.jpg";
import banner3 from "../assets/carosel/3.jpg";
import banner4 from "../assets/carosel/4.jpg";
import banner5 from "../assets/carosel/5.jpg";



export function Carousel() {
  return (
    <div class="container-fluid p-0" style="">
      <div
        id=""
        class="carousel slide mb-3 mt-4"
        data-bs-ride="carousel"
        data-bs-interval="10000"
      >
        <div class="carousel-inner">
          <div class="carousel-item active">
            <img src={banner1} class="d-block w-100 img-fluid"  alt="Banner 1" />
          </div>
          <div class="carousel-item">
            <img src={banner2} class="d-block w-100 img-fluid"  alt="Banner 2" />
          </div>
          <div class="carousel-item">
            <img src={banner3} class="d-block w-100 img-fluid"  alt="Banner 3" />
          </div>
          <div class="carousel-item">
            <img src={banner4} class="d-block w-100 img-fluid"  alt="Banner 3" />
          </div>
          <div class="carousel-item">
            <img src={banner5} class="d-block w-100 img-fluid"  alt="Banner 3" />
          </div>
        </div>
        <button
          class="carousel-control-prev"
          type="button"
          data-bs-target="#homeCarousel"
          data-bs-slide="prev"
        >
          <span class="carousel-control-prev-icon" aria-hidden="true"></span>
        </button>
        <button
          class="carousel-control-next"
          type="button"
          data-bs-target="#homeCarousel"
          data-bs-slide="next"
        >
          <span class="carousel-control-next-icon" aria-hidden="true"></span>
        </button>
      </div>
    </div>
  );
}
