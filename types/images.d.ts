declare module "*.jpg" {
  const image: import("next").StaticImageData;
  export default image;
}

declare module "*.jpeg" {
  const image: import("next").StaticImageData;
  export default image;
}

declare module "*.png" {
  const image: import("next").StaticImageData;
  export default image;
}

declare module "*.webp" {
  const image: import("next").StaticImageData;
  export default image;
}
