export function formatdate(date){
  let formateddate=new Date(date).toLocaleDateString("en-IN");
  return formateddate;
}