# sen-lab-schools-service

> 🏫 **Service de gestion des établissements scolaires** Sen Lab Visa.

**Port** : `3003` · **Schéma BDD** : `schools_svc`

---

## Rôle

CRUD des écoles (lycées et collèges du Sénégal). Une école est l'entité racine à laquelle sont rattachés :

- Les administrateurs d'établissement (`role=admin`)
- Les enseignants (`role=teacher`)
- Les élèves (`role=student`)
- Les classes

## Endpoints

| Méthode | Route | Rôles |
|---|---|---|
| `GET`  | `/schools` | sysadmin/admin |
| `GET`  | `/schools/:id` | tous (auth) |
| `POST` | `/schools` | sysadmin |
| `PATCH`| `/schools/:id` | sysadmin/admin |
| `DELETE`| `/schools/:id` | sysadmin |

## Modèle

```ts
School {
  id          string   // UUID
  name        string   // ex: "Lycée Limamou Laye"
  region      string   // ex: "Dakar"
  createdAt   DateTime
  updatedAt   DateTime
}
```

---

## Stack

- **NestJS 10**
- **Prisma 5** (PostgreSQL)

## Variables d'environnement

```env
PORT=3003
DATABASE_URL=postgresql://senlab:...@postgres:5432/senlab?schema=schools_svc
JWT_SECRET=...
```

## Lancement

```bash
pnpm install
pnpm prisma:generate
pnpm start:dev
```

## Lien parent

🔗 [`sen-lab-infra`](https://github.com/senlabvisa/sen-lab-infra)
