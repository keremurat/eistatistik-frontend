"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminShell } from "../AdminShell";
import { CategoryIcon } from "./categoryData";
import { MenuIcon } from "../../components/MenuIcon";
import { ResourceStatus } from "../../components/ResourceStatus";
import { useResource } from "@/lib/api/useResource";
import { demoFavoriteCategoriesInitial, listFavoriteCategories } from "@/lib/api/favoriteCategories";

function PlusIcon() {
  return (
    <MenuIcon name="plus" size={16} />
  );
}

function Caret() {
  return (
    <MenuIcon name="chevronRight" size={16} />
  );
}

export default function FavoriteCategoriesPage() {
  const state = useResource(() => listFavoriteCategories(), [], { demoInitial: demoFavoriteCategoriesInitial });
  const categories = useMemo(() => state.data?.items ?? [], [state.data]);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("tr");
    if (!needle) return categories;
    return categories.filter((category) => category.name.toLocaleLowerCase("tr").includes(needle));
  }, [categories, query]);

  return (
    <AdminShell>
      <div className="fav-page">
        <header className="fav-head">
          <div>
            <h1>Favori Kategorileri <span>{state.data?.total ?? categories.length}</span></h1>
            
          </div>
          <Link className="orders-create" href="/admin/favori-kategorileri/ekle"><PlusIcon />Yeni kategori</Link>
        </header>

        {!state.data ? <ResourceStatus state={state} label="Kategoriler" /> : <section className="fav-card" aria-label="Favori kategorileri listesi">
          {categories.length > 0 && (
            <label className="fav-search">
              <MenuIcon name="search" size={18} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Kategori ara" aria-label="Kategori ara" />
            </label>
          )}

          {categories.length === 0 ? (
            <div className="fav-empty">
              <span className="fav-mark"><CategoryIcon name="tag" size={22} /></span>
              <strong>Henüz kategori yok</strong>
              <p>Favorileri gruplamak için ilk kategoriyi oluşturun.</p>
              <Link className="orders-create" href="/admin/favori-kategorileri/ekle"><PlusIcon />Yeni kategori</Link>
            </div>
          ) : visible.length === 0 ? (
            <div className="fav-empty">
              <strong>Eşleşen kategori yok</strong>
              <p>Aramayı değiştirin ya da yeni bir kategori ekleyin.</p>
            </div>
          ) : (
            <ul className="fav-list">
              {visible.map((category) => (
                <li key={category.id}>
                  <Link href={`/admin/favori-kategorileri/${category.id}`}>
                    <span className="fav-mark" style={{ "--fav": category.color } as React.CSSProperties}><CategoryIcon name={category.icon} size={20} /></span>
                    <span className="fav-copy"><strong>{category.name}</strong><small>Sıra {category.order}</small></span>
                    <span className="fav-count">{category.favoriteCount} favori</span>
                    <Caret />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>}
      </div>
    </AdminShell>
  );
}
