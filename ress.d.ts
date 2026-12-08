// ress は CSS だけのパッケージで型の宣言を持たない。pages/_app.tsx の副作用の import を型検査で解決できるようにする
declare module "ress";
