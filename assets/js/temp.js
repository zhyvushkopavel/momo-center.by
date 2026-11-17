/*Dropdown Menu*/
$(".dropdown").click(function () {
    $(this).attr("tabindex", 1).focus();
    $(this).toggleClass("active");
    $(this).find(".dropdown-menu").slideToggle(300);
});
$(".dropdown").focusout(function () {
    $(this).removeClass("active");
    $(this).find(".dropdown-menu").slideUp(300);
});
$(".dropdown .dropdown-menu li").click(function () {
    console.log("dropdown-menu li");
    $(this).parents(".dropdown").find("span").text($(this).text());
    $(this)
        .parents(".dropdown")
        .find("input")
        .attr("value", $(this).attr("id"));
});
/*End Dropdown Menu*/



$(".scheme .part").mouseover(function () {
    $(".scheme-popup").hide();
    let popupId = $(this).data("id");
    $(".scheme .part").attr("data-active", "");
    $(".scheme-item").each(function () {
        if ($(this).data("id") === popupId) {
            var popup = $(this).find(".scheme-popup");
            $(popup).css("top", "-" + ($(popup).outerHeight(true) + 15) + "px");
            $(popup).css(
                "left",
                "-" +
                ($(popup).outerWidth(true) / 2 - $(this).outerWidth(true) / 2) +
                "px"
            );
            $(".scheme .part[data-id=" + $(this).data("id") + "]").attr(
                "data-active",
                "active"
            );
            $(popup).show();
        }
    });
});
