import { dehydrate, QueryClient } from "@tanstack/react-query";
import { ToCategories, ToTags } from "components/button";
import { ListWithTitle, Panel, PlainList } from "components/container";
import { Villager } from "components/cta";
import { Footer, Header, Main } from "components/layout";
import { SimplePagination } from "components/pagination";
import { PageTitle } from "components/title";
import {
  Block,
  Columns,
  Page,
  PlainText,
  Stacked,
} from "components/unflexible";
import {
  type Event,
  Link as EventLink,
  getGetEventsPrefetcher,
  useGetEvents,
} from "domains/event";
import {
  getGetCategoriesPrefetcher,
  getGetCategorizedNewsArchivePrefetcher,
  getGetTagsPrefetcher,
  type News,
  Link as NewsLink,
  useGetCategories,
  useGetCategorizedNewsArchive,
  useGetTags,
} from "domains/news";
import {
  getGetRestaurantsPrefetcher,
  type Restaurant,
  Link as RestaurantLink,
  useGetRestaurants,
} from "domains/restaurant";
import {
  getGetShopsPrefetcher,
  type Shop,
  Link as ShopLink,
  useGetShops,
} from "domains/shop";
import { Order_By } from "lib/graphql";
import { url } from "lib/util";
import type { NextPage } from "next";
import { useRouter } from "next/router";
import { StoreContext } from "providers";
import { useContext, useEffect } from "react";
import { colors } from "variables";

export async function getStaticPaths() {
  const result = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE || ""}/category?post_type=news`,
  );
  const data = await result.json();

  return {
    paths: data.category.map((t: any) => ({ params: { id: t.id.toString() } })),
    fallback: "blocking",
  };
}

export async function getStaticProps({ params }: any) {
  const queryClient = new QueryClient();
  const prefetches = [];
  const limit = 9;

  const id = Number.parseInt(params.id, 10) || 0;

  const result = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE || ""}/category/${id}`,
  );
  const category = await result.json();

  if (!category.category_by_pk) {
    return {
      notFound: true,
    };
  }

  const getCategorizedNewsArchivePrefetcher =
    getGetCategorizedNewsArchivePrefetcher({
      categoryId: id,
      limit,
      offset: 0,
      orderBy: { created_at: Order_By.Desc },
    });
  prefetches.push(
    queryClient.prefetchQuery({
      queryKey: getCategorizedNewsArchivePrefetcher.key,
      queryFn: getCategorizedNewsArchivePrefetcher.fetcher,
    }),
  );

  const getEventsPrefetcher = getGetEventsPrefetcher({
    limit: 3,
    offset: 0,
    orderBy: { created_at: Order_By.Desc },
  });
  prefetches.push(
    queryClient.prefetchQuery({
      queryKey: getEventsPrefetcher.key,
      queryFn: getEventsPrefetcher.fetcher,
    }),
  );

  const getRestaurantsPrefetcher = getGetRestaurantsPrefetcher({
    limit: 3,
    offset: 0,
    orderBy: { title: Order_By.Asc },
  });
  prefetches.push(
    queryClient.prefetchQuery({
      queryKey: getRestaurantsPrefetcher.key,
      queryFn: getRestaurantsPrefetcher.fetcher,
    }),
  );

  const getShopsPrefetcher = getGetShopsPrefetcher({
    limit: 3,
    offset: 0,
    orderBy: { title: Order_By.Asc },
  });
  prefetches.push(
    queryClient.prefetchQuery({
      queryKey: getShopsPrefetcher.key,
      queryFn: getShopsPrefetcher.fetcher,
    }),
  );

  const getCategoriesPrefetcher = getGetCategoriesPrefetcher();
  prefetches.push(
    queryClient.prefetchQuery({
      queryKey: getCategoriesPrefetcher.key,
      queryFn: getCategoriesPrefetcher.fetcher,
    }),
  );

  const getTagsPrefetcher = getGetTagsPrefetcher();
  prefetches.push(
    queryClient.prefetchQuery({
      queryKey: getTagsPrefetcher.key,
      queryFn: getTagsPrefetcher.fetcher,
    }),
  );

  await Promise.all(prefetches);

  return {
    props: {
      id,
      categoryName: category.category_by_pk?.name || "",
      dehydratedState: dehydrate(queryClient),
      limit,
    },
    revalidate: 60,
  };
}

type Props = {
  id: number;
  categoryName: string;
  limit: number;
};

const CategorizedNewsArchivePage: NextPage<Props> = ({
  id,
  categoryName,
  limit,
}) => {
  const router = useRouter();
  const { page } = router.query;
  const pageNumber: number = Array.isArray(page)
    ? Number.parseInt(page[0] || "1", 10) || 1
    : Number.parseInt(page || "1", 10) || 1;

  const store = useContext(StoreContext);

  const getInitialCategorizedNewsArchive = useGetCategorizedNewsArchive({
    categoryId: id,
    limit,
    offset: 0,
    orderBy: { created_at: Order_By.Desc },
  });

  const getCategorizedNewsArchive = useGetCategorizedNewsArchive({
    categoryId: id,
    limit,
    offset: limit * (pageNumber - 1),
    orderBy: { created_at: Order_By.Desc },
    options: {
      enabled: pageNumber !== 1,
    },
  });

  const totalPages =
    pageNumber === 1
      ? Math.ceil((getInitialCategorizedNewsArchive.count || 0) / limit)
      : Math.ceil((getCategorizedNewsArchive.count || 0) / limit);

  const { restaurants } = useGetRestaurants({
    limit: 3,
    offset: 0,
    orderBy: { title: Order_By.Asc },
  });

  const { shops } = useGetShops({
    limit: 3,
    offset: 0,
    orderBy: { title: Order_By.Asc },
  });

  const { events } = useGetEvents({
    limit: 3,
    offset: 0,
    orderBy: { created_at: Order_By.Desc },
  });

  const { categories } = useGetCategories();

  const { tags } = useGetTags();

  useEffect(() => {
    store.busy.setIsBusy(
      !getCategorizedNewsArchive.categorizedNewsArchive &&
        getCategorizedNewsArchive.isFetching,
    );
  }, [
    getCategorizedNewsArchive.categorizedNewsArchive,
    getCategorizedNewsArchive.isFetching,
  ]);

  return (
    <Page
      title={`${
        categoryName || ""
      } のニュース | ヤナガワ村 | 群馬県高崎市の商店街・飲み屋街`}
      description={`「${
        categoryName || ""
      }」カテゴリーのヤナガワ村のニュースです。群馬県高崎市柳川町や中央銀座通り周辺の商店街・飲み屋街エリアを「ヤナガワ村」と呼び、より愛される街にしたいと考えています。高崎市で人気の観光スポットや、美味しい飲食店・居酒屋、イベント等の情報をお届けします`}
      path={`news/category/${id}`}
      ogType="article"
      header={
        <Header
          title={`${
            categoryName || ""
          } のニュース | 群馬県高崎市の飲み屋街【ヤナガワ村】`}
        />
      }
      footer={<Footer />}
    >
      <Main color={colors.background} avoidHeader>
        <PageTitle title={`${categoryName} のニュース`} />

        <Stacked paddingPos="top" paddingSize="narrow" wrap>
          <Columns justify="center">
            <Block widthXL="100%" maxWidth="900px">
              <Panel>
                <Stacked paddingPos="none">
                  <PlainList
                    items={(pageNumber === 1
                      ? getInitialCategorizedNewsArchive.categorizedNewsArchive
                      : getCategorizedNewsArchive.categorizedNewsArchive
                    ).map((n: News) => {
                      return (
                        <li key={n.id}>
                          <NewsLink news={n} />
                        </li>
                      );
                    })}
                    border={`1px solid ${colors.gray}`}
                  />
                </Stacked>

                <Stacked paddingPos="top" paddingSize="thin">
                  <SimplePagination
                    page={pageNumber}
                    totalPages={totalPages}
                    setPage={(page: number) => {
                      router.push(`/news/category/${id}?page=${page}`);
                    }}
                  />
                </Stacked>
              </Panel>
            </Block>
          </Columns>
        </Stacked>

        <Stacked paddingPos="top" paddingSize="thin" wrap>
          <Panel>
            <Stacked paddingPos="none">
              <PlainText>
                <h3>カテゴリーで検索</h3>
              </PlainText>
            </Stacked>

            <Stacked paddingPos="top" paddingSize="thin">
              <ToCategories
                postType="news"
                categories={categories}
                selected={id}
              />
            </Stacked>

            <Stacked paddingPos="top" paddingSize="narrow">
              <PlainText>
                <h3>タグで検索</h3>
              </PlainText>
            </Stacked>

            <Stacked paddingPos="top" paddingSize="thin">
              <ToTags postType="news" tags={tags} />
            </Stacked>
          </Panel>
        </Stacked>

        <Stacked paddingPos="top" wrap>
          <ListWithTitle
            title="飲食店"
            subtitle="笑顔でお待ちしております！"
            items={restaurants.map((r: Restaurant) => (
              <RestaurantLink restaurant={r} key={r.id} />
            ))}
            more={url("restaurant")}
          />
        </Stacked>

        <Stacked paddingPos="top" paddingSize="narrow" wrap>
          <ListWithTitle
            title="物販・サービス店"
            subtitle="ここでしか出会えないもの。"
            items={shops.map((s: Shop) => <ShopLink shop={s} key={s.id} />)}
            more={url("shop")}
            reverse
          />
        </Stacked>

        <Stacked paddingPos="top" paddingSize="narrow" wrap>
          <ListWithTitle
            title="イベント"
            subtitle="一緒に盛り上がろう！"
            items={events.map((e: Event) => <EventLink event={e} key={e.id} />)}
            more={url("event")}
          />
        </Stacked>

        <Stacked wrap>
          <Villager />
        </Stacked>
      </Main>
    </Page>
  );
};

export default CategorizedNewsArchivePage;
