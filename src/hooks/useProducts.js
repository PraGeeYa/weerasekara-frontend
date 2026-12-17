import { useEffect, useState } from 'react';
import api from '../services/api';
import CATALOG from '../data/catalog';

let cache = null;

// Loads the product catalogue from the backend; falls back to the built-in list if the server can't be reached.
export const useProducts = () => {
  const [products, setProducts] = useState(cache || []);
  const [loading, setLoading] = useState(!cache);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let alive = true;
    api
      .get('/products')
      .then((res) => {
        if (!alive) return;
        const list = Array.isArray(res.data) && res.data.length ? res.data : CATALOG;
        cache = list;
        setProducts(list);
      })
      .catch(() => {
        if (!alive) return;
        setOffline(true);
        setProducts(CATALOG);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  return { products, loading, offline };
};

export const findProduct = (products, idOrSlug) =>
  products.find((p) => p._id === idOrSlug || p.slug === idOrSlug);
