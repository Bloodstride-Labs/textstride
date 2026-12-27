#include "textstride.h"
#include <assert.h>
int main(void) {
    const uint8_t left[] = "cat", right[] = "cart";
    assert(ts_distance(left,3,right,4,4)==1);
    return 0;
}
