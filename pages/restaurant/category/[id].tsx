import { dehydrate, QueryClient } from "@tanstack/react-query";
import { ToCategories, ToTags } from "components/button";
import { ListWithTitle, Panel } from "components/container";
import { Villager } from "components/cta";
import { Footer, Header, Main } from "components/layout";
import { SimplePagination } from "components/pagination";
import { PageTitle } from "components/title";
import { Columns, Page, PlainText, Stacked } from "components/unflexible";
import {
  type Event,
  Link as EventLink,
  getGetEventsPrefetcher,
  useGetEvents,
} from "domains/event";
import {
  getGetCategoriesPrefetcher,
  getGetCategorizedRestaurantsPrefetcher,
  getGetTagsPrefetcher,
  type Restaurant,
  Link as RestaurantLink,
  useGetCategories,
  useGetCategorizedRestaurants,
  useGetTags,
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
    `${process.env.NEXT_PUBLIC_API_BASE || ""}/category?post_type=restaurant`,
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

  const getCategorizedRestaurantsPrefetcher =
    getGetCategorizedRestaurantsPrefetcher({
      categoryId: id,
      limit,
      offset: 0,
      orderBy: { created_at: Order_By.Desc },
    });
  prefetches.push(
    queryClient.prefetchQuery({
      queryKey: getCategorizedRestaurantsPrefetcher.key,
      queryFn: getCategorizedRestaurantsPrefetcher.fetcher,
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

const CategorizedRestaurantsPage: NextPage<Props> = ({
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

  const getInitialCategorizedRestaurants = useGetCategorizedRestaurants({
    categoryId: id,
    limit,
    offset: 0,
    orderBy: { created_at: Order_By.Desc },
  });

  const getCategorizedRestaurants = useGetCategorizedRestaurants({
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
      ? Math.ceil((getInitialCategorizedRestaurants.count || 0) / limit)
      : Math.ceil((getCategorizedRestaurants.count || 0) / limit);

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
      !getCategorizedRestaurants.categorizedRestaurants &&
        getCategorizedRestaurants.isFetching,
    );
  }, [
    getCategorizedRestaurants.categorizedRestaurants,
    getCategorizedRestaurants.isFetching,
  ]);

  return (
    <Page
      title={`${
        categoryName || ""
      } の飲食店 | ヤナガワ村 | 群馬県高崎市の商店街・飲み屋街`}
      description={`「${
        categoryName || ""
      }」カテゴリーのヤナガワ村の飲食店情報です。群馬県高崎市柳川町や中央銀座通り周辺の商店街・飲み屋街エリア「ヤナガワ村」には、「人」を目当てに飲みに行けるような、温かい飲食店がたくさんあります。昔ながらのディープで笑顔あふれる雰囲気をぜひお楽しみください。`}
      path={`restaurant/category/${id}`}
      ogType="article"
      header={
        <Header
          title={`${
            categoryName || ""
          } の飲食店 | 群馬県高崎市の飲み屋街【ヤナガワ村】`}
        />
      }
      footer={<Footer />}
    >
      <Main color={colors.background} avoidHeader>
        <PageTitle title={`${categoryName} の飲食店`} />

        <Stacked paddingPos="top" paddingSize="narrow" wrap>
          <Panel>
            <Columns repeatXL={3} repeatM={2} repeatS={1} gap="wide">
              {(pageNumber === 1
                ? getInitialCategorizedRestaurants.categorizedRestaurants
                : getCategorizedRestaurants.categorizedRestaurants
              ).map((r: Restaurant, index: number) => {
                return (
                  <RestaurantLink
                    key={r.id}
                    restaurant={r}
                    className={`${
                      page ? "inview__in" : "inview"
                    } inview__scale0010 inview__delay${index % 3}`}
                  />
                );
              })}
            </Columns>

            <Stacked paddingPos="top" paddingSize="thin">
              <SimplePagination
                page={pageNumber}
                totalPages={totalPages}
                setPage={(page: number) => {
                  router.push(`/restaurant/category/${id}?page=${page}`);
                }}
              />
            </Stacked>
          </Panel>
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
                postType="restaurant"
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
              <ToTags postType="restaurant" tags={tags} />
            </Stacked>
          </Panel>
        </Stacked>

        <Stacked paddingPos="top" wrap>
          <ListWithTitle
            title="物販・サービス店"
            subtitle="ここでしか出会えないもの。"
            items={shops.map((s: Shop) => <ShopLink shop={s} key={s.id} />)}
            more={url("shop")}
          />
        </Stacked>

        <Stacked paddingPos="top" paddingSize="narrow" wrap>
          <ListWithTitle
            title="イベント"
            subtitle="笑顔でお待ちしております！"
            items={events.map((e: Event) => <EventLink event={e} key={e.id} />)}
            more={url("event")}
            reverse
          />
        </Stacked>

        <Stacked wrap>
          <Villager />
        </Stacked>
      </Main>
    </Page>
  );
};

export default CategorizedRestaurantsPage;
