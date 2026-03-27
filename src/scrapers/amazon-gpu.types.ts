export type GpuSearchTarget = {
  label: string;
  url: string;
};

export type ProductResult = {
  title: string;
  price: number;
};

export type GpuSearchResult = {
  label: string;
  products: ProductResult[];
};
