const AddQueryParam = (name, value) => {
  console.log(name, value, window.location.search)
  const newQueryParams = new URLSearchParams(window.location.search);
  newQueryParams.set(name,value);
  console.log(newQueryParams)
  return GetQueryString(newQueryParams);
};

const RemoveQueryParam = (name) => {
  const newQueryParams = new URLSearchParams(window.location.search);
  newQueryParams.delete(name);
  return GetQueryString(newQueryParams);
};

const RemoveQueryParamReload = (name) =>{
  const newQueryParams = new URLSearchParams(window.location.search);
  newQueryParams.delete(name);
  SetQueryString(newQueryParams);
}

const SetQueryString = (query_params) => {
  const URL = `${window.location.origin}${window.location.pathname}?${query_params.toString()}`;
  window.location.replace(URL);
}

const GetQueryString = (query_params) => {
  const URL = `${window.location.origin}${window.location.pathname}?${query_params.toString()}`;
  return URL;
}

export { AddQueryParam, RemoveQueryParam, RemoveQueryParamReload };

