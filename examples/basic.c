#include "textstride.h"
#include <assert.h>
int main(void) {
    const uint8_t left[] = "cat", right[] = "cart";
    assert(ts_distance(left,3,right,4,4)==1);
    uint32_t ends[]={1,3}, lengths[2];
    assert(ts_lengths(left,3,ends,2,lengths,2)==2 && lengths[1]==2);
    return 0;
}
