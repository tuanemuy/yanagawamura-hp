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
  getGetCategoriesPrefetcher,
  getGetTaggedEventsPrefetcher,
  getGetTagsPrefetcher,
  useGetCategories,
  useGetTaggedEvents,
  useGetTags,
} from "domains/event";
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
  const result = await fetch(`${process.env.NEXT_PUBLIC_API_BASE || ""}/tag`);
  const data = await result.json();

  return {
    paths: data.tag.map((t: any) => ({ params: { id: t.id.toString() } })),
    fallback: "blocking",
  };
}

export async function getStaticProps({ params }: any) {
  const queryClient = new QueryClient();
  const prefetches = [];
  const limit = 9;

  const id = Number.parseInt(params.id, 10) || 0;

  const result = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE || ""}/tag/${id}`,
  );
  const tag = await result.json();

  if (!tag) {
    return {
      notFound: true,
    };
  }

  const getTaggedEventsPrefetcher = getGetTaggedEventsPrefetcher({
    tagId: id,
    limit,
    offset: 0,
    orderBy: { post: { created_at: Order_By.Desc } },
  });
  prefetches.push(
    queryClient.prefetchQuery({
      queryKey: getTaggedEventsPrefetcher.key,
      queryFn: getTaggedEventsPrefetcher.fetcher,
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
      tagName: tag.tag_by_pk?.name || "",
      dehydratedState: dehydrate(queryClient),
      limit,
    },
    revalidate: 60,
  };
}

type Props = {
  id: number;
  tagName: string;
  limit: number;
};

const TaggedEventsPage: NextPage<Props> = ({ id, tagName, limit }) => {
  const router = useRouter();
  const { page } = router.query;
  const pageNumber: number = Array.isArray(page)
    ? Number.parseInt(page[0] || "1", 10) || 1
    : Number.parseInt(page || "1", 10) || 1;

  const store = useContext(StoreContext);

  const getInitialTaggedEvents = useGetTaggedEvents({
    tagId: id,
    limit,
    offset: 0,
    orderBy: { post: { created_at: Order_By.Desc } },
  });

  const getTaggedEvents = useGetTaggedEvents({
    tagId: id,
    limit,
    offset: limit * (pageNumber - 1),
    orderBy: { post: { created_at: Order_By.Desc } },
    options: {
      enabled: pageNumber !== 1,
    },
  });

  const totalPages =
    pageNumber === 1
      ? Math.ceil((getInitialTaggedEvents.count || 0) / limit)
      : Math.ceil((getTaggedEvents.count || 0) / limit);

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

  const { categories } = useGetCategories();

  const { tags } = useGetTags();

  useEffect(() => {
    store.busy.setIsBusy(
      !getTaggedEvents.taggedEvents && getTaggedEvents.isFetching,
    );
  }, [getTaggedEvents.taggedEvents, getTaggedEvents.isFetching]);

  return (
    <Page
      title={`#${
        tagName || ""
      } のイベント | ヤナガワ村 | 群馬県高崎市の商店街・飲み屋街`}
      description={`「${
        tagName || ""
      }」タグのヤナガワ村のイベント情報です。群馬県高崎市柳川町や中央銀座通り周辺の商店街・飲み屋街エリア「ヤナガワ村」では、お子さまからご高齢の方まで、男女問わず楽しんでいただけるイベントを開催しています。その最新情報をお届けします。`}
      path={`event/tag/${id}`}
      ogType="article"
      header={
        <Header
          title={`#${
            tagName || ""
          } のイベント | 群馬県高崎市の飲み屋街【ヤナガワ村】`}
        />
      }
      footer={<Footer />}
    >
      <Main color={colors.background} avoidHeader>
        <PageTitle title={`#${tagName} のイベント`} />

        <Stacked paddingPos="top" paddingSize="narrow" wrap>
          <Panel>
            <Columns repeatXL={3} repeatM={2} repeatS={1} gap="wide">
              {(pageNumber === 1
                ? getInitialTaggedEvents.taggedEvents
                : getTaggedEvents.taggedEvents
              ).map((e: Event, index: number) => {
                return (
                  <EventLink
                    key={e.id}
                    event={e}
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
                  router.push(`/event/tag/${id}?page=${page}`);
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
              <ToCategories postType="event" categories={categories} />
            </Stacked>

            <Stacked paddingPos="top" paddingSize="narrow">
              <PlainText>
                <h3>タグで検索</h3>
              </PlainText>
            </Stacked>

            <Stacked paddingPos="top" paddingSize="thin">
              <ToTags postType="event" tags={tags} selected={id} />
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
            reverse
          />
        </Stacked>

        <Stacked paddingPos="top" paddingSize="narrow" wrap>
          <ListWithTitle
            title="物販・サービス店"
            subtitle="ここでしか出会えないもの。"
            items={shops.map((s: Shop) => <ShopLink shop={s} key={s.id} />)}
            more={url("shop")}
          />
        </Stacked>

        <Stacked wrap>
          <Villager />
        </Stacked>
      </Main>
    </Page>
  );
};

export default TaggedEventsPage;
