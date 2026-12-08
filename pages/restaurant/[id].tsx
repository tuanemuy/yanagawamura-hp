import { dehydrate, QueryClient } from "@tanstack/react-query";
import { ToCategories, ToTags } from "components/button";
import { ListWithTitle, Panel } from "components/container";
import { Villager } from "components/cta";
import { Footer, Header, Main } from "components/layout";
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
  getGetRestaurantPrefetcher,
  getGetTagsPrefetcher,
  Single,
  useGetCategories,
  useGetRestaurant,
  useGetTags,
} from "domains/restaurant";
import {
  getGetShopsPrefetcher,
  type Shop,
  Link as ShopLink,
  useGetShops,
} from "domains/shop";
import { extractFile } from "lib/cms";
import { Order_By } from "lib/graphql";
import { extractDescription, url } from "lib/util";
import type { NextPage } from "next";
import { colors } from "variables";

export async function getStaticPaths() {
  const result = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE || ""}/post?post_type=restaurant`,
  );
  const data = await result.json();

  return {
    paths: data.post.map((n: any) => ({ params: { id: n.id.toString() } })),
    fallback: true,
  };
}

export async function getStaticProps({ params }: any) {
  const queryClient = new QueryClient();
  const prefetches = [];

  const id = Number.parseInt(params.id, 10) || 0;

  const getRestaurantPrefetcher = getGetRestaurantPrefetcher({ id });
  prefetches.push(
    queryClient.prefetchQuery({
      queryKey: getRestaurantPrefetcher.key,
      queryFn: getRestaurantPrefetcher.fetcher,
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
      dehydratedState: dehydrate(queryClient),
    },
    revalidate: 60,
  };
}

type Props = {
  id: number;
};

const RestaurantSinglePage: NextPage<Props> = ({ id }) => {
  const { restaurant } = useGetRestaurant({ id });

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

  return (
    <Page
      title={`${restaurant?.title || "飲食店"} | 群馬県高崎市のヤナガワ村`}
      description={
        restaurant?.overview ||
        extractDescription(restaurant?.details || "") ||
        "ヤナガワ村の飲食店情報です。群馬県高崎市柳川町や中央銀座通り周辺の商店街・飲み屋街エリア「ヤナガワ村」には、「人」を目当てに飲みに行けるような、温かい飲食店がたくさんあります。昔ながらのディープで笑顔あふれる雰囲気をぜひお楽しみください。"
      }
      path={`restaurant/${restaurant?.id || ""}`}
      ogType="article"
      ogImage={
        restaurant
          ? extractFile(restaurant.keyVisual, "1200")?.url ||
            restaurant.keyVisual.url
          : undefined
      }
      header={
        <Header
          title={`${restaurant?.title || "飲食店"} | 群馬県高崎市のヤナガワ村`}
        />
      }
      footer={<Footer />}
    >
      <Main color={colors.background} avoidHeader>
        <PageTitle title="飲食店" />

        <Stacked paddingPos="top" paddingSize="narrow" wrap>
          <Columns justify="center">
            <Panel className="inview inview__scale0910 inview__delay1">
              {restaurant && <Single restaurant={restaurant} />}

              {!restaurant && (
                <PlainText>
                  <p>記事を上手く読み込めませんでした。</p>
                </PlainText>
              )}
            </Panel>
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
              <ToCategories postType="restaurant" categories={categories} />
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

export default RestaurantSinglePage;
