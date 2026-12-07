import type { UseQueryOptions } from "@tanstack/react-query";
import { Restaurant } from "domains/restaurant";
import {
  type Category,
  type GetCategorizedPostsQuery,
  type GetPostQuery,
  type GetPostsQuery,
  type GetTaggedPostsQuery,
  type InputMaybe,
  Order_By,
  type Post,
  type Post_Order_By,
  type Post_Tag,
  type Post_Tag_Order_By,
  type Tag,
  useGetCategoriesQuery,
  useGetCategorizedPostsQuery,
  useGetPostQuery,
  useGetPostsQuery,
  useGetTaggedPostsQuery,
  useGetTagsQuery,
} from "lib/graphql";

type GetRestaurantVariables = {
  id: number;
  options?: Omit<
    UseQueryOptions<GetPostQuery, unknown, GetPostQuery>,
    "queryKey"
  >;
};

export function getGetRestaurantPrefetcher({ id }: GetRestaurantVariables) {
  const key = useGetPostQuery.getKey({ id });
  const fetcher = useGetPostQuery.fetcher({ id });

  return {
    key,
    fetcher,
  };
}

export function useGetRestaurant({ id, options }: GetRestaurantVariables) {
  const getRestaurant = useGetPostQuery({ id }, options);
  const restaurant = getRestaurant.data?.post_by_pk
    ? Restaurant.fromPost(getRestaurant.data.post_by_pk as Post)
    : null;

  return {
    isFetching: getRestaurant.isFetching,
    restaurant,
  };
}

type GetRestaurantsVariables = {
  limit?: number;
  offset?: number;
  orderBy?: InputMaybe<Post_Order_By[] | Post_Order_By>;
  options?: Omit<
    UseQueryOptions<GetPostsQuery, unknown, GetPostsQuery>,
    "queryKey"
  >;
};

export function getGetRestaurantsPrefetcher({
  limit,
  offset,
  orderBy,
}: GetRestaurantsVariables) {
  const key = useGetPostsQuery.getKey({
    post_type_slug: ["restaurant"],
    limit: limit || 9,
    offset: offset || 0,
    order_by: orderBy || { created_at: Order_By.Desc },
  });

  const fetcher = useGetPostsQuery.fetcher({
    post_type_slug: ["restaurant"],
    limit: limit || 9,
    offset: offset || 0,
    order_by: orderBy || { created_at: Order_By.Desc },
  });

  return {
    key,
    fetcher,
  };
}

export function useGetRestaurants({
  limit,
  offset,
  orderBy,
  options,
}: GetRestaurantsVariables) {
  const getRestaurants = useGetPostsQuery(
    {
      post_type_slug: ["restaurant"],
      limit: limit || 9,
      offset: offset || 0,
      order_by: orderBy || { created_at: Order_By.Desc },
    },
    options,
  );

  const restaurants = ((getRestaurants.data?.post as Post[]) || [])
    .map((p: Post) => {
      try {
        return Restaurant.fromPost(p);
      } catch {
        return null;
      }
    })
    .filter((item: Restaurant | null): item is Restaurant => item !== null);

  return {
    isFetching: getRestaurants.isFetching,
    restaurants,
    count: getRestaurants.data?.post_aggregate.aggregate?.count || 0,
  };
}

type GetTaggedRestaurantsVariables = {
  tagId: number;
  limit?: number;
  offset?: number;
  orderBy?: InputMaybe<Post_Tag_Order_By[] | Post_Tag_Order_By>;
  options?: Omit<
    UseQueryOptions<GetTaggedPostsQuery, unknown, GetTaggedPostsQuery>,
    "queryKey"
  >;
};

export function getGetTaggedRestaurantsPrefetcher({
  tagId,
  limit,
  offset,
  orderBy,
}: GetTaggedRestaurantsVariables) {
  const key = useGetTaggedPostsQuery.getKey({
    tag_id: tagId,
    post_type_slug: ["restaurant"],
    limit: limit || 9,
    offset: offset || 0,
    order_by: orderBy || { post: { created_at: Order_By.Desc } },
  });

  const fetcher = useGetTaggedPostsQuery.fetcher({
    tag_id: tagId,
    post_type_slug: ["restaurant"],
    limit: limit || 9,
    offset: offset || 0,
    order_by: orderBy || { post: { created_at: Order_By.Desc } },
  });

  return {
    key,
    fetcher,
  };
}

export function useGetTaggedRestaurants({
  tagId,
  limit,
  offset,
  orderBy,
  options,
}: GetTaggedRestaurantsVariables) {
  const getTaggedRestaurants = useGetTaggedPostsQuery(
    {
      tag_id: tagId,
      post_type_slug: ["restaurant"],
      limit: limit || 9,
      offset: offset || 0,
      order_by: orderBy || { post: { created_at: Order_By.Desc } },
    },
    options,
  );

  const taggedRestaurants = (
    (getTaggedRestaurants.data?.tag_by_pk?.posts as Post_Tag[]) || []
  )
    .map((pt: Post_Tag) => {
      try {
        return Restaurant.fromPost(pt.post);
      } catch {
        return null;
      }
    })
    .filter((item: Restaurant | null): item is Restaurant => item !== null);

  return {
    isFetching: getTaggedRestaurants.isFetching,
    taggedRestaurants,
    count:
      getTaggedRestaurants.data?.tag_by_pk?.posts_aggregate.aggregate?.count ||
      0,
  };
}

type GetCategorizedRestaurantsVariables = {
  categoryId: number;
  limit?: number;
  offset?: number;
  orderBy?: InputMaybe<Post_Order_By[] | Post_Order_By>;
  options?: Omit<
    UseQueryOptions<
      GetCategorizedPostsQuery,
      unknown,
      GetCategorizedPostsQuery
    >,
    "queryKey"
  >;
};

export function getGetCategorizedRestaurantsPrefetcher({
  categoryId,
  limit,
  offset,
  orderBy,
}: GetCategorizedRestaurantsVariables) {
  const key = useGetCategorizedPostsQuery.getKey({
    category_id: categoryId,
    post_type_slug: ["restaurant"],
    limit: limit || 9,
    offset: offset || 0,
    order_by: orderBy || { created_at: Order_By.Desc },
  });

  const fetcher = useGetCategorizedPostsQuery.fetcher({
    category_id: categoryId,
    post_type_slug: ["restaurant"],
    limit: limit || 9,
    offset: offset || 0,
    order_by: orderBy || { created_at: Order_By.Desc },
  });

  return {
    key,
    fetcher,
  };
}

export function useGetCategorizedRestaurants({
  categoryId,
  limit,
  offset,
  orderBy,
  options,
}: GetCategorizedRestaurantsVariables) {
  const getCategorizedRestaurants = useGetCategorizedPostsQuery(
    {
      category_id: categoryId,
      post_type_slug: ["restaurant"],
      limit: limit || 9,
      offset: offset || 0,
      order_by: orderBy || { created_at: Order_By.Desc },
    },
    options,
  );

  const categorizedRestaurants = (
    (getCategorizedRestaurants.data?.category_by_pk?.posts as Post[]) || []
  )
    .map((p: Post) => {
      try {
        return Restaurant.fromPost(p);
      } catch {
        return null;
      }
    })
    .filter((item: Restaurant | null): item is Restaurant => item !== null);

  return {
    isFetching: getCategorizedRestaurants.isFetching,
    categorizedRestaurants,
    count:
      getCategorizedRestaurants.data?.category_by_pk?.posts_aggregate.aggregate
        ?.count || 0,
  };
}

export function getGetCategoriesPrefetcher() {
  const key = useGetCategoriesQuery.getKey({
    post_type_slug: ["restaurant"],
  });

  const fetcher = useGetPostsQuery.fetcher({
    post_type_slug: ["restaurant"],
  });

  return {
    key,
    fetcher,
  };
}

export function useGetCategories() {
  const getCategories = useGetCategoriesQuery({
    post_type_slug: ["restaurant"],
  });

  return {
    isFetching: getCategories.isFetching,
    categories: (getCategories.data?.category as Category[]) || [],
  };
}

export function getGetTagsPrefetcher() {
  const key = useGetTagsQuery.getKey();

  const fetcher = useGetPostsQuery.fetcher();

  return {
    key,
    fetcher,
  };
}

export function useGetTags() {
  const getTags = useGetTagsQuery();

  return {
    isFetching: getTags.isFetching,
    tags: (getTags.data?.tag as Tag[]) || [],
  };
}
