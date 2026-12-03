/**
 * 记忆星系 —— DSH 客户端视图
 *
 * ⚠ 本文件由 tmp/build-client.mjs 生成，不要手改。
 *   视觉/交互一律改 plugin/lib/render.js（它又来自 memory/viz-template.html），
 *   然后跑：node tmp/build-render.mjs && node tmp/build-client.mjs
 *
 * 这里只负责三件事：从工作区读 memory/.galaxy.json → mountGalaxy() → 卸载时 dispose。
 */
window.__ModuleLoader__.load({
  id: '@xiyuecho/dsh-memory-galaxy',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useRef, useState, useEffect } = React;

    /* viz.html 整页（脚本+数据都在里面）在构建期被 gzip 后 base64 内联到这里。
       DSH 启动时只下载这串 base64，挂载时解压一次，之后全局缓存复用。 */
    const VIZ_GZ_B64 = 'H4sIAAAAAAACCu29aXfbRrYo+r3X6v9Qlm9C0oIgkCIpiZTk68TuTtbN9GKfPjfLrZsFEqCIiAQYABoo2W/J82w5iad4iON0BncG2xk6liXZXuv+lI5ASp/8F+7du6qAAghKck6/cz/cl3PaImquXVW79lR7j+zY+/arB957Zx+puvXa2B//MAJ/SU01J0Z75qp9r77Vg4m6qsHfuu6qpFxVbUd3R3um3ErfUI+fbqp1fbRn2tBnGpbt9pCyZbq66Y72zBiaWx3V9GmjrPfhh2SYhmuotT6nrNb00TQ24hpuTR9bv//Qe3aydf1O++cV8j8fkTf1umU3yZ/VmjrbHOmnhf74hxHHbeIPQgq2Zbnz8IuQvr7SRGGnMqBkFbVI+voMc7KwUx/Sy5UsfGpGvbBzqDQ8oObgs2aYemFnupRRBpQib6Chm5phThR2VirZSn4AylUtFz7LmawGn2WrphV25lR1uFKBb9UuV41pXSvsHCwNZYexJ6es2oWdJSVfqlSw6cPwz675kjXb5xhz0EHJsjXd7itZs5gHgJdKltacr6v2hGEWlGJVNyaqbiGtKC8VrWndrtSsmULV0DTdLJbU8uSEbU2ZWmFatZMw8VSxbNUsm30b5mSKTapimW4hnW3M9qflPOl50yjblmNVXPKe+ppu9Eg97xjmxJ9Uc4Lsf7VH6nnNsNUJw7TIftV0yJ9f6ZGcpuPq9b4pQ3JU0+lzdNuocIDN6KVJw+2DPvqcumW5VZicasL6Gqqjazi7nWqjMa8ZTqOmNguVmj4rTo6WcFx1Qp9vWI7hGpZZsPWa6hrTehFKF9LFumHSzVNQOoBBhyKAxFY12F4T8Fc33WTZsMs1naguySkvkWz+JWmnUkpnMhmiwM+8MpzOkGwOfuPeITCsFB1XedofeKlmlSeLdBS4KuIKladsx7ILE7Za4hVlzVYnJgxzYl7ILBnmxOE//gGLVKe0YMZqybFqU65erOkVt6AUXatRUIoNVcP9mFEasySTb8ySgWxjlqSHGrPFujrLYFI3zGQurzRmpXz2pVRxrs8wNX22kGOgaViG6ep2nz6tm65TMC1T3xpo6YHMSySdy78EcFNeAlDZEyU1OSBlpbQiycNDqc60gRTJ5SOJ+RQZyoTTlJQI4uqURsbIrvnIMNUp1woKVNP+ySAKyTRmi3TPGXN6IZ3jnzN0RfKKUqzpLjTmNNQyAFBOZ/Q6OyI7yxVtUM8HjcvOVGleaC8tQ4viedKMeqqjSSWr14t0VH0ly3WteiGtNOiBlm1rJrzlJ9RGAZZNrRkTZp/h6nWnUNZhxrjJ+2ZstVGAf+i4Ppzv2PrpQaUx62+JIdgHAAiGSmDhphzsgqYU0o1Z4lg1QyM7MwOZ0oAWs+qwKumMlB6UMkOSPJSJQSPWlIu4EveNAKUBNtWdHxYqVnnKmWcDYUAe0HLZIaWIOK+qatYMrpxCBhqzBLsdVqR0fljK5HKSnFboZihNua5lzvM5Dv6OOW4+OwoBNsTScHlAy/Kzy/afOMWM7G+tilo3as2CYVZ123CFwRaqgJDiJ8++KpWKUEG2zC6giow8BKAsX5mdWkkfYg3urKlNa8p1pJ0Vo+bqtsMOSR9gj+EG3XR5viXLVaPhgzYHoFU6QDs8PPxCwFWkdFbKZCV5MBcBLrtpNwFuY7Y45cCB0mt62aX7K3RkYo5Kx4SIrFnuPD0ggw3/ZhnsmFlOeUkcfnnKtnXTfRUGG92kcLTE/KC3g5rqqn2WOdqT7hmf5wtS0QcruWJkTdNZJVfuANiAImUzUj4PeDGuWaVnfN4CBOM2C3I241+ObsfS/g58NaDXaYOuUddLqh23W3BPBAjJtOBPzEqEGiJOQzW7YdCdg9rQ4PBQcaZquDqORufNCrgNtkO4TcNsTLkH3WZDH7VVc0Ifn48hBvgdnAfMWoah8QVgJFp4//Grt6ZP6Gbc7WsHzXGUnt0WsOne78D4WDu4kMOYvvjBlOMalWYfo5axWp9uMqqJDpLCdjvnIschyCoa7FgMBcdiKPZY8MYNExB9HxI6oZZkIAv89jKZzc4ZTLjjnoF2VTugLoYVTZ+QdlYqw2pahb+6ks9zesAw3W50ERI+L7ZGO3NqfmAw7y9Clo0uZjtGKUtXn3X7/ES9VjMajuHgKPt3kfa317zFv60tLbS/Pf589bx38+na03Pewx/XVm9sfPuRd/pha/FS+8vl1tVT3g/X1pbOPl893b51x7v/mbd4YePr089Xz/y2cLT97XHvx8XW2bO0euvs92tLC+t3zz9fPd96uLT+7Nba0oWNUxe8xc9/WzhKdvVD3/+1rmuGSpIBAQjklNKYTTFGiG9vBh0gGQ8zNgQh3FBNvcYWM6vwA4+oj36yFaUg9y8ButthKVNbr3B6iC6xoip6ekjaqQwqajqT8mHc10QKL6Bwga6FnUWynIai4ywUOJfhlG2rVgO8RYc+vFW5Prc6VS/NC6PcmdYz+YHB6KXHG9LrDbc5H943YYqH7gk8gPzoCUh0IDtdLeIZYscjI7RLShFWInxRbkLP5hQlQmcGV6A9VS85XVFvvjSYHxqOIVJDo0zLw2JrROUgGFTVTBwOFYoy8iegdCiENL1s2Sqe4ClT023oLlSxxKuUc2VdV6LzpWUbhjZP+VecVX+a1C3TwjMbmWHHXZdnd53cQKmBCKHBOHYhBI5sjoEMKVCF0qB8iplKnpFfeHc7nWR+PnSF0psuvAL++rnqhE+SAWU83IUi61jgKInWQWkA2cj/JysDjNqYDPjZCdvQivBPn6vXGzXV1eHqnKqbTmEQmcyKT25RSrGDMI5MasjH/HxGiJfD06E056ZjzWRSMRRoOp8uZ1Q+C6K586EdEGRogQwlvMVmLFvrK9m6OlnAf/sggdZz9HLoDMEBiTKQ+YCBzFXy6pBCd7prq6ZTsex6YarR0O2y6uhFgVUd4ivdsK1pf6kBlZBu0IkBaww4tMxgVtk2Hu5gKJThVEziQCoVjJbINTXEFw+IqEUr6flKJTLYnDhbImu6250qLA8NDpc6F0Wt1SKnMZ9jp80yK2JzCjbng7QxSwa7nB42SLzP4HBO67ZrlNUaQ+RpH5taZkWuGhPV+egOHcpKmYwipXOKJKfzPi+Wy2rl4bxQuW5o83G7Oz2clQYHQ3WpTFGoW7NmOuqms7TT9GC442FVzZaGaGWUG3YsUxiGQzles5QvK1omRI03bB1R1WYnBDohen0+NHiGEkAaWzAtu67WiptOXklFlmdAWEAU6zASRbZ1vOi3j1oLGR9THxZaiEoUEJmlI8gsftf4zdQMx52Pw2JdcNRW6I1TT0C/cTphCBqM0kadiCA0JqJuLWEqqY4OO6EYEqkAACKMOUMkXCxNexRmpqRz6c67HXl2tiVUvTRcLnfcEpEhF2qq4/aVq0ZNmw/3Bm1FCzPZyiaCEWUwFRWz+PVlcz6MsBktEaEkAn4yk4+OV3Y517k95iCGy400OFNthm+uYhSl0QpIM9p6LbgzMh10XXgTs7PTyR4Mh5gDEMbjEdIMWy/jMtJ7/zArILIHuA8D7iD/Uog3wOVnCUD/xvIKvFlKXAvU8tB0leeBKFwYb+alw77apH8XaV37dePaL62Vj7zb17xHP7WOfOF9eYExQ8CIrdxZv393/e55mtG6/rT95fLz1dOts9e9xc/Ja/+2l3iPflo/9qR960j778sb1355vnpGqH75Xuv0o/Wvj7R+PPp89QYWX3xAKwMbdvnX9X888i5d9Ba/bV/5tPX5qY0vrkP69Tut63fWli54Jy+sf/Fd6/xd1iRMRi5btZracHQttHwknWcSTeKf5nBxFBxLHYkgoOZn3T8nUOiANTFR0+fFC24ohFPzHcgtHy/gUwey2aEuEuKMAgLULIj5ghuoUlLKQ8UI1RTBKqFLKKAPI/dv3dC0mt5VzhrMM8xsxMvdUJbKjkL/LtLn/0faf19uf/qEahefr95YW1po3b5LVY4bx560frrbunWmde3X9s2r688+9X48KtZlS1unm7hTOmGYjg5qGy5lGFC2FGVGhT8s+UXVWb5uRYEFGsxKci6XiuhlsimSz7yUwotJs61GHxUXF0q1KTuZacym+EmjuI14P37WWvjGe3Zi4+5K+9ad9o3j69cW154sItTObtz+YuPo31q374bEXWRt9Ub75tXWxTOtfyyuf3Pa+/Re+8ZxcpA2OR7evmF4xpYhO4w66JJVk+0CWhYokVkBV2QHlFiu3JcrwInLdMq9UHwkXnqhw5DJlLOZTaTdQ8iiCEJj2NwEVHBUt6FI8H+wEqGxVzOiFivKVMXxpWxX60O6XhnqzuXyDhqh9rNxTFs3unCoMlwuZcKgdg2/wTSlr5SuYrZ8ZVAbzuJlKghlw+05rt5wAvaMrVFfINrbYrTDkdGK6w6NxPRGaoYIk/ghEce1LVDUcv2grlQq0bWI1FN9XT2jPEXlHODCOP5uOHaviop6FHPI2RhFfawevoNLzQZcKlUUdW5yTXWqukZ2DgzklMHKpmonZShV5GI1UVcDTFrk2xeL/n25tXCEXpZrSwve4lfts7+2Fo6QXuIt/ry2dG79m49pundq2Vv8228LR72Tn64tnWn98NX6g19a1y+2frq7trzcvnXu+er5tScne9YffOUdubG2srD2+HSP9/Ra69aZtaWFtaVvW9cvtu/eh0o/XwnEo2yJ+mDzdhXwDwnC47wgoh9IF0UkJCyNwCzwPTgwnFW1zkMJmuYumlYArZTJS/LgUJyMI5MdyGRLMXuG76th2FZc8QosmVyf6KM7Upx2SM4YV7Y6pUmRJCozjqaiMD5CeYz0c/ubkX5uHATV4K9mTBNDG+1RG40eNNDxU9DCg6YRMlJWzWnVwYzydM/YSD9N4Nm8UnVK41UIGammQxZCI5S34wUpidBDUN432sOov37i/XjFW11Ye3a3deTBxu0vWref9Yz98+rTkX5afWykv5oO+oCeyzXVcUZ7nKlSDx36VAmGqBnTseVsayYYJCEjqLjCih/2kEZNLetVq6bp9mhP69Kt9i9fUBKS9JPWD39rXT0FuoOvj/62cL61+PHayq+/LVz4beH8+q8nWtfv/LZwoYcACV626o2a7uqjPValEupMgIFaq/WMeSfubZxa9CcXX7JiuD1j3pcX1p5cWP/m5Po3H29R3mkYZs/Y+qlv1598v0VRyy4ZYP9FQWOZMKLv46ptDk9si2m3t4I9mxIqwLdVlmkYQ3AELRvNrKklCsZj9yjjMdIPmZ0rjKrJHtRN0na1P9lWvWc7BQ9YPZsBgp2X6NRDv3k5em6F5nCwIwbBQzraI2o/KpWBUlaPU3ezLOjPGGvd+nbj2g/tiw8iM9+saZCKD7P63slHcTX5OgAl2zM2YmDZ9rEfnq+eXv/17Nryfe/0yfVfz258d/356pkX6LqsDIKhXdysaBYdVfvql+1rV16g3Vw5nx/MsSk9+bh1928vUJmqTljl1Svty/dClWOXEpBtz1jr3NXWuSeta+fWn3wPRpCtlRvrT+63V//euvwUvr3F896pFXp64bt99DHgw1vn1h983Tp2Ym3ponfi5/UjlyFvn1Mm3uLV1q+ngw6FX6pjaDp2jTx/T3RAeAn0jI2UxtpHH68tLWx8ca11/c5If2msfeucd/9Y+8Zxisx+WzhCkRn8uP1Va/nSSMkeW1v5yls863183jv9HfAQiLvbN47T8cWCgDFDPYwTGROHjaPFW4em+ZXozefX8a8dtt9K1qw/s2pmjF4e3pNPvDMXKNNHBzbSX83wYo2x9Wefri196z36au3JLe/88vqz67Ts2srK2pMrtMZvC0dH+hshoHYZG9zKPWOtYz+vf30EQHf64fqzU97FFR8qz1fveA8ekz2vk/UHv1DyCG6EhZX2yie0KO/ygt+FU7aNhjv2xz+AiOTKw9aF+xT0z1dv0Kvk+erpvftfIxunzj9fPbO2egPUzDhtf1qwgNfveDefsvrnj3qnH5IZw9SsGfn999/88/t79xzY8/77BPXX5xE63oUr7XPft8584q0uUCi1rp5aW/m1de1X7+GPIE357Li3sgyfJ0+sH7ncvnF84+jf1laecBKtbJmOS/aSUZKM6enll2P6l01L050U2R03tgKZ75nQTd1WXV3b4/YUenokhj4L8z2u5aq1noIi9TDjXvxdtVz8C+a8+IPb8eIHGPDSKrY13VOYP3xY6sER9BQOjks9blWv89+66Rqu4X9pE/Tn4eIfcF1ihQzknyc/Ju2bV9eWzv62cF4US/y2cIGSKEAUPP61vYLgPX9m4+P73uJ3a8vL3sUVuim8iye9xZ/WVm+sP7j928JRXJn1Z5+27v+jdfmpd+uet3ql9cnFtZW/tT8/svb4nHfmwvPVG96Fn9eePKNZ3oPHQKrjugN5vXySUtjeV6daC9+2bxxfWwYCnA5n7fEd79FP7ZVFKlzzTi23bn+1tnySL2myMmWiKJHUJ/bBht/vqq6epDJHut6UoBwlO5J7YY330iUVfso13Zxwq1Q6Li7zvjffOfDe+++TUdoG5hsVktyBnyli6+6UTe2ANas8VddNF9UVMp7/NwzHlVVNSyY4VZugXdBhlaxZMhrUm9DdfTUdfr7SfB3qiDWw05I1G+qyZM3KTGwySipqzQGm4XAqCVVoF6++/cbb7+4no2SecPvyBDMwT0gE7MsTTJ+SkAjalyeY9VJCIr59eYIZmCckgvblCWZgnpAI7kdsRB9WhxLksN/1W3ve3LefhLv2b3feefvYD37H3slHoU7pvef3Se9QsYdX337rT++/+hZ2AZqzQmLju+vtJ/fXnt1NSKRuaIXE2tIPfgLIyhNrTy6yBKGhd959+y+8oYbqVgsJeqOsP3rgPT2ekIimunohQXd8++Z978mVhEQSsNB9kJXgFVrXvmrdugMzqqqGWUjQ27e98k3rzDOoAYX7LLPWTBQSaysnWHFhJHv3vEdGyVA+q8B/RRAl0ozy9GZbpTydCNa87MK2Kk9DqVfhTpt1k4mMJpRAfmiz9rAAVkBMIggj6aGNiidps2/ue5OM+keqrjaSJhkdI2+XPtDLrqw6jjFhJucPS8SUCJ7O2YIikSb8Mwf/TOP3NCZMY4qKKSqmqJhiFxTY4jC0/n7i3f9s7ckn62ePto8+fr562jvx88bl++sPLjxfPQPywicX2k/uty//6N0/tv7ss/btBZESWP/lnvfsmHfyZ+/+DeD2ly54i0eBgjl703uw6l36iE9r31sH4L7YK3N8Sw4dIgfHUzhDPX6GOpvhpGFqBZKY1JugzoTzAhxigegyvFqRSGmqPKm7UGImIcWAxC4MSKSu10u67RTIwXEsAxO/uezdv+EdWWx/A/Jk79LX3ulPW2cWWrfOUJhsHHuytnrDW/zcu3WvdWZh/dlnkYnTW7X989nW6Utw6d/8ov3pE2jdmi2Q5JuqW5Vt1dSsejJF+oicS5FdBDTBxGpukT+3WT5fPAra1/f+dzJKTH2GvKk2kgdlWX5z35sSkWV531sHxoMtdNCUDU0i5niK7sma7pI39rz39r/ByiQQByWKNPnAa/sA74ySg+Ms5a2392LCm/velJ2aUdaTtBH/3ihNGTVtv6vaDrs1ANny5kdHSaJi63oiNR9qO7ZZjpyp+ojOEajyhiNMkyL0imWTJC1RJ1YFmuFqMpo6qcOVJQ6DzpPsJnUZf5ICSdblsq0D8QGbMrE7wRW8eF/QruWq6iQn9WYqxcYiO7oLCRLsYlae5UzQnJTcmHKqSWZbipMBSE7qTZgIrBMrDynJ1HgxDmp0uCmsJTuW7SaTqkRKKVhQobtSit2+pE9MVlOhS1mvObrQEk301wMzYLck6bEysJMQONkhIqNiJ1A6sB2HYhVbLfMG2bBGRkma7CYKKRCD9JOkmNdH0uH61Sk9umoGXbSMkiN9tH04CTlYPYPsItnBFHmJDOSVUDtl0yWjfNCsN1aA7jE+O0IMwDCOq9o7E6SXUAAwvEOXQKKJvHxNLem1QuwY97u2YU5QsLBNnUuRQrg+Q2G0o7I1ZboFGK6Pp/yCVcN1Cv4cbF2bKuvJpCOROi6PQ3ph/0Ip2LxKSoL/8cqcZvDrUylLsg5V6zJFnHT0rGiC75hgAJa7nfpVy+2syzVAZb1AMkCDWLZeIIqAsjlwgQwokATc+vQo0g+g3wvEnKrV/Dap8JYkqk4tCWtVndJl1/qTMatrSSVFeklCGsy8JOXzL6USfqXfcUk6xkRd9W9LaOQwPch0r4qYq2yZZdVN0pNEs20dEeI+4CfwoKFGs7+frC2tbHxx3Tt5YuMY6NfaZ/7RXn4Gt8/DxfbKce/EvfVnn/22cMT78pv2yvH1Z5+1Tl9qX3zwfPX8+v2/ty+vADl/60xP+8lHPcCIPzjpLX8tYOFwt7i79+39Mw70lT37972PHwICD6FQF1Aom0T42MOJd2W2CQTkWA/ON8mk8NGoYU7p8SVGyVDKP2/YLaBDg4wSpUgMMkL8skVi9PamAjGcX/gDMkoM0kvSRfJBuMIHoQps1hQBzxO1QOrOQWNcIiX89cG4f7gdta73aWozwdeVkMMUT/6+oW7abxLHDpjKr7/5SNjFcTggYYNV5LezsIA6LOBeGZlYkXVTyShQCYitddmxpuyynpJIKZTsqvaE7gqMkgoIZUcpsqzCNuKzlEiJz0KX4S+fATTDUhBHTM4kgF8siUmMqEuREt9ftF2VHRoA/KZbmLExrx/YFyEPooAJagcEChvdDhhK2XDhpg3NFgEBbeP9r8uqbGipFPaGBABNkbDf/bqbTKViq5U6qpXiqmH+hN9sCtleVjtaoCQUUFmBwwI9DwIAJN3/N9u9CekOZjYPFr2lb9Yf3WnfXvDO3nu+ekZAKFMNYLf2me47TBPH0YoA3UmA7r63DsQgjckYpLHD3/yp+QDahJkSwXo7wHsBCm6yv3N48rguL0zz1Z3UPNToHSV1ebYIlfBnswj18Oec3/qkDE07s6Q/OIJwg07K1iy9P4u8IPTtNGMKNiMFYXDOXEzBOaEgP8UBpkblYNIM9qIpHAtO9jEyJZ0mvQTZAXgqnM5I9MP50HaTpozkA7IGYN5Dbx+s5tfIZCQyIA8BZSMHdzLWyOZ40zVrIt1ImkhLQGsDciZFdglINWmGbnyQKAC9k5YHgLqJpSYwO00KlMI73MkKD+wl3tIx78eFKDcM+2BCnXKc/bqukVGSUTJ5Ja2kiwIMMZ/tR7FsMvjYRdJpZSCXzmVwounMQDaXIi8TZXawQv8TZElT4bov4bMcRUmRfvYLF1Sm77L/FR1Ov0iH4qLiyvdlyC5/6ZJTqRT/LFtO0s9753Wyi0z74PeB5+i69gYq6GIgKEC7OycHLfzJ1rvxbCBPo9SESHqzlIpl71PL1WTSjWU0bNWcBHTewTeYndwCuD6I4Rb4xt1NGxOhkcGdnwZWgif2kwyvwFiK9MCgnFOGKFuREur3k/SQwg+Nz57vIoqcDY3LtrswMekBqJ7PKGQXHVuBDGOKovBucH0hj0/VlVXAXP7yquYE9GnbQf4cz3cMMy6/2WU4fp1OOMkDiFYyAH522OA7p4iUcH8/aR35GGwpH5/buPaLd+senOqNU+fXlj9u31xqXbznrS74VwYSUi6jpFwygq0Rw+3t5ddHHL1lUjqrkyaLUIQmpQTnA6xF12KPvxeRHHsl+PxgvBgtrAGkXwGA95E9sjorEa1JU5o0pSkRbY6mzNGUuc5G+GpUmw3LTWrYCtRLwZlOd5Q3GSaJ3TCDsACZHLI3wf7YE2D+wVDGK0KG0BGcYw2ApOuaCCI+hAb0j+PoIxrgII3u6lxRLLsHATMKUNpFGkWEB343/e85/J7Db7EqwrQ3qIoQ7Q2qIjx7Y6oe5j8PhwljuvlOX/I+ug4s1M1f2itX6F4E1urSMbB0/O566+qD7XI6yPR1kz1kYZ8NhI6oyyFdIJk8ZCux2f4h5O3j3y4Ejc9oBWskIBRsXC05SXYeYZHF1kSaP4qhhJMdKd2o+k2HLg9B+uhjXULqFBkhTuoVcJLfB2CTRjWEgLBWk9ZqirXiys3RcnP+rgaMtlXrMCQYWRGIP/q7Cb/n6O85oeg0LTtNi02L5GWwtSI3lYuXFHFlPvUicWU+IfjNB12kiLHztqV3pcCXgRQOT70g/owI+eigkmpIQgmCFgucL71q1RuqrSdLkWz4A0xBRzFgQwT6410ySrJMaEYHE1zMZuzFTC/bJNzFrAIj5WO3l7Bv3yW7SFKRc0AUAU6BT7xnM/lcNjuQG8ynGf3DqZ8U33CmHH/1AZkdLyP3H9aZuEJdSuWUoFj85bmtHnAzmXQzmeJmOizKfVpnz7Yu/9q6ctO7dNHnzdaffN86fWn9yb2NI594i0dbVx6ikves9/T42rPb7Suf/rZwZOO7697y1/QTtMqL367f//v6Nx97y19v3FhkTysu3lt/djMqjX8bTLli+LVAVE7qsmWXQP4PIjZGvW2OJ7eNrTR6xuASdWV+h8LJhG9+g8LphO+5CD56N+b2nBMREBu2G07yq9XV2WR6SCLvRurs8dGcq5qZpDYnEW02UuY9sZE+VMcErBd8ac1UpMq/w5rLylCO9NOyDWsmyUbUT/KKBER8LlUkVO908oR36/T6k++9p9e8Z991yHoizDdbRtOa2WQlxfOGQm+EkMh1ux3yueCiYLDpJaY1Q3axOfFXbgzhdaJ6OkG/GMV/nTg7UoyiTLgCKLRD7DGQdGqtUYVBhVg91yhPbqpYwhKcG0EBHiQwhVQxDFchZ/73yUAlAuxJPaJUiKNcJyOUqwB0EA0Wt6JoJ7tQtCXaQoh8hep47Ep47FT/2JXw2Kn+sSvhsVPluWjlDGHUmQbLjXSZBkuFFJk2FyUmM0C/p+Zpp52Iskh7j82Y65YBQ5AHc8WA6OsgqZG20jKpDiK6AvdZRgFGUcuQXjKQhWGL5VRA15R6pfRtpQhpnIIV0zgVy9OCRkrQSG+4kRI00htupASN9MY2cjgGWbqRVXMjq+Z2rNqLsRqM1Juq1Si6Suf5pY2oTSIaAI4TqcD+ZZG89LVqDHzizBt4b6jRyfvJ4fljcpTOEk6fGcFneLnugsEOZYv0jhW/5vyvEA3fCMMDGpGwMv47J2p3nQYZI5kMFUSiKHOUZDJA3DSKfu+TQdeTQb+T/g4F+qR3lBVn6GuXL7ahREgvIxHi8+dY/lxMPnbCEmG2w/khXypDk0dgMTMpH3EqMeiug/Y0GdkpILCtGW+Btdj3ZoC9tsuNB5gLqguo6z+AuF4Ibf0nIq2tUJaAsAaUAGMNDYUx1r8AX/2HsVXsUUWViqBNCWEyUE/AQoJqgi8lpDVZGl9OSJtjaXOhQ7w9nEbLvoEtBcJzVOSA2EQB+4B0PhcqPdmltCIrAyBmUWRFyYfNGYCFAKHIG4ANJ1kejLkTsJjaAVpMjQcugKBziTG1Y5ExNW6Zo4vTiKULIzBtwNI0YC0achxYKz4dbJhJRR6WEDTp0AZtsLE3ZGHwDTb0htwMJc7RxCgEGgGSz7PK4tec/7UZkm8gkm8gkm/EIvl8GMnnGZJvBEi+ESD5RgeSb1Ak3xCQfBFnSBObYuIcS/TReTwiH2aStQgmT+c6UHlUawJi1VvLa0sXW2eveE9+jLck/AuaYs6ACUO1oKD1AiDLpjpDRkmfIuck0jDccpV+DWQkMmdZdSC8JVJW63vB28EoyWSRS+7vZ522fr63/s1JZir446L3+Mra0g9gA/jgsbcMtuJrS1fbV857ty+1Pj+FJoQ3NxbOrC39QA0Mwar8/jF4avzNCrWLh6f4+Fainz6R2Dj2pL1yxbt/zDfFVOs4k4gNxwR+T2DCxJwwQXjsZBoop+DmvJCMD5tosmuDwhH/8+WHvuSQPneideCJ5GtWTaP3IS19/tTGx6db58+sLZ0D63vkv8EI8PI9MKle+gVmeOTW2pNF+twqJAVq2BYYOSZnJdKUyJx4HzcAbwLOLKt1PJiAM5vsGzY14Ms59j0nyHDKTVE40lRnUkxx6nNhkCZUmE2TUehuF1Ttg4Z3EacpFJjzC4AulRYoiwXKDbFL3ETQaUPslKYKlZrYKpyTcoP0QSe74AAK3WZ4AadBemmBslhAExnzjKIE27SPzGXEvgB1pXOoToE9LeQAF1cBBCSq1GBvkb/IM6AFIr0AoF3Egb1G/iJXWWKTJTpAJh/ukO/ZOjwvDVFYWsMWMWhG4kbx1Jn6O8asXnsX3LAg6qXDh0GMUtNiuVwDdwH/Dq/kiziQcMZr+LCZTm1axsf0ZBQb2AVdFyGVPrzG5CpLxvLuLJghHOCer5Jaw5ZA0Q7CDf6TDgjUAQ4/MtFJVwz3L4Y+I/DlOwKSMmRkj5saDKpVKgDATewLyuBrgmdP8PwJoQBdO7scVSmS3dx+sQD3nVB4UtdhP/rLz3FbkWzzPxDUnDjdvnwPq46mycapRXgN8v1dinSpHM87fwLUDjc/5uaddcMEc9y0PiyBgyD43Uc/DPM9IeM9llGMY4Ecuxy+umEqHHmYMrIzyM3MhVWhDRV1SCZj4Q4dIlR12ZAdVHlmOCnERulvTviW8I7rg0ZSRT52/7zBNy3RS0v4Db0Xaeg9pCrEht6LNMRKCA0JauPSTMcxx7H04aDBbKkaV+A9WuA9EQ3MiSNLwtHoI0MoXy7NSCQJh6IPIdRPSgxXsW3iN6/IGUH8l5WI4fwJ4h/oybkU2DLNkTGikN1kjhRwy6W6H5vIFf4D3IvwiBjfFMdf4a/826v/bd8BNPXyTSokNLWUEvDeIyEl+FOPhEQNMsbFBwqujjenZRaC9yMwJPpwhP7CdyN4UQrvRtg3PhqhxYx6I0uTyWGJfFgA60ytQv+4hUTCv37RFJUJlGnKh1O63XzHphBh6T4OmTZ8Ixi4XfE6XT9/zLv5C5gmocug56tnvBOn15+dgheMRy5E7GV2CFbdL79MZy1rFeG3Gz5LZZTThxQmArFYhorJMhkJWjp0iJTJWNCab5bDyQu2f7sY8cyHLI4RPLuJ6Vu7OVZdpwa1kIUGY3VqLlbwCZV+vk2AuKBujG6d8T56srb0A6NegO4Cw9LQYKglj9Axtm765mRIHOOsLPMgN+AZ92uwzUui0z3c8Z7lzlfrD75Yf/BD6+cr0Y3sL3RVbb5dEe2ddpjy+1W1mSL0L0VcaBcNRrx/NdEQm/qt87+hBFrtUz1XSnatN6wZ3X5VdbhBKxssbTQiCSnXG39Ra8lpiVgNiTCLR+HKNpy3puD4w4NvqwLmObCO5hSsVEIkoUDOgWV3k2kwGJlmAxLpHaHMW9hCknVICtxGXLS5dGaQGE9aDX+7qo5OEmOJgj+pWTJGmkUxdySUOxLJHRtNFIS6o9HKoeyRIFvTK+pUzS0QoW0ARbMYo6VoQESZ/wfOePLDEEWr2ogJPpRd26iDZrNRM9xk/1+d3v4UtyR/xbJqumqKgGswTHFwPHo32uoM3I7YcOf9aKszMduB3crCCW/IYOfvOv9uuNVkYmcC8XiDExRjIBvqFFg1mH5W0ILjOKmxKr6vCVnAlSLWxJ0do8FsIhXtbFroLNe9M/7IgKIbphQOzR6HMb3lMNjbw03Hkd/GOMRjGR6IbJjl2pSmO8npVMxwAPeRhlxX3XI12f8/jHojOTZ6aGT00NihkUOjqeRftdR/6U8J44sOgR1q0bJRIvWD6XH4NzO+jT4BNUY77d1ur1B5q/76/8dftfns4b6/avMZ9u9f5b/KHYn/pV92dcdNNjqW4yAYBIzTNcFjlJDlRPdlSZpRi4CxUaLi1daRMxK/WyMwSh4cGRsf3Q2giQx6u4AKdftCEIsDy5YzFnd5o2sXmf9YF/x1D5y1xpZnrW9rXONuD9fs4LdpcLjcVLcHDNHKnXUF+PgEBEP8tLLPbVHkXOBkXJQJRruD1wKrgxDpJ1wUlOr4ULCWD0qm5kM0ZNi0lOdww/niFhokaDtoWtanofcKgqFiJs1UKkUJIzCkDwgjesMxWQJ1TLPZS19WBM8jI9l9O5qSb0LD5OY1sSW6n1hjyYRmTCf4Uz36+v0ttQ40fAI8lSdAsS1DqBFHd2W4lUq8LE+0TColoCRdaZzsJol0ghRIQhHpl/fL9DEuOlmALRmwB4SlyiyBsgp+atVyGcvgJ8GXwDr46TyFsRF+OnyRwwdL4/5MDdPU7dcOvAmC/ETI1YxmuT3cOwt9+AVUIH2QD9PrJQlw0YKOWSAH38tjBjOcYpQcTFgg5QAsZKTEW4467fMDuAzlerDZ98vQE/hNQVgGa2SZ5ZpRBoFyktpKhYA/SnYIn8VtLxQz/AAfDGC8EOYm2TM0tudktQEL9Sr4403qNbR0SIn8VV2d1F+tGo0kvliU6PM5ieDLVU2vpP6/2Jo4OU2vdOy+37HW+KtjnXEy21iESb0ZXgZI2GQhsPy/bil8LKr7yLIrEvkwgc959kH0NPB5AQ5Rkgl0QJWQiO6jEYY6UYtF+Qd5Wq3BI0ikssXXhxQRF4mDK8uxKYRzeAfcBUHWZtNjW4marwmMOeXKA28LB+hjNFmWOVoGKaD/7ty/NTuI/tR48BCZyUzBA9e+2mbIFoskUhLRDlhblDxg4ZZljYIEB4pDNfZbEXPRppXlBsb2KASS6CwjD5Z5TQQ/bw3r85StWgjMQ5tm+YBRDwuQVVF81RvqTSK9Qk8hfyhit9utVKE2IUkVsaSCj/TwZ9ygSSAZGaU1d5MEnBcsfFAdF8u4sWVK42FvL9GVAx9uwEbos9T5hik2I7p2Y688gr4DkqyXJMj/SwBZ8D7DXNUWOz9Y3u6Hkq9ayl/4bZbtNm+1VkukOvGZsCVqtbdh43Iqg9IzSGMIlwmdYCwlErmesL1UeDGQXNqPfkEte0+tlkwIMc5K44mU3yKglbHuyFQkVkJYNbX56lMoBM5/XHQMmUxYZkIKDXmLJdwM0hXD7QbpQEFaDCtIi4HCgzXPddGG+YprbuoLpmGYOG1WNr5nQXO5g/8u8gyo1QUmvGx4WKjw3GJcWAYHxkvHj0xQnu7gv4t+xiZD44UFSt9PClspc+PYI7fWls6BI7Rrv/r+zqi1NPXX0jp9qXX1ITxgpWbTd5a9UyfjZO6C4x9qLoq3FJScB/Kn4PseoL4cElSASv14JchhSSxpYEFekhldo7o4UhKNUYOS66e+bV/+Ed5GLX+UALYiEM9T55ivqPZm68M8aOIKsUn4p++NCG4obUK9Ud+d7OCV/GNJm4f3LuCEhGWGse4bckBrlbqtMlbHC4MOkvcT3UtUxsleHWIlWtKHRYiGKnVSs6EGoLovTY4MQFQ++k5u+Bw3QXU8IifhEAuhT+YVuBsYOgE7ip0y7jpMhtX2g6hQ4GQh7Q1qdMFEn6JPncDphD8iRl3ZKPtkr4l5T8HbzmJgdjLKLHy4fkhHlzoccnTvkt1kAN/7pZnZZ5xVIK368sus3TE0QKSWgsxSmxHGHF1Gj3oEc0eI0ljtWT8GgqBegQWHdSGKCYIBb3KaqlNa2Hfc5sjR90ksuo+DLtAvgmuGNll/P1m//3DtyeLa0tnW93epz2zIcO0mEYQR+CJnv2vZoMmf0N3XXb0Oru1em9Je5fEiElSglEgnUuCVDUJJhD3hlYOSRZhF5Mwm/nl1KcEEJodJWUW9gp4i89SVdBjJ69PiKx99WnZcq/GObTXUCZUCOKRixis+PCR+BsRRsZPSMTTLBEIAxgekwD+vPuW6NwQTCUHH6QIdibUSkBMxszwcePHreFHB9t0819k7VWvG9I0N4qRJuHRUVZmixXt7I1YlTLwhPic38aFrx1sFGHvoYhDfSCI1G/f8MGz3ANSt9+XfO6t2Fltb+pZebYnNyS4cfpTqpu0nqNtIpKYpsKDhfvwOLD4wsXX77m8LC//z0W8LC5CLMOglCZ7mOy+kbXEpE5fXQLn2sR9YZtXidb2Tj1gaSJt4Ivo2ZOlc2sTyqKNDlgcSpy3mPlXqMnPvxI9dpkk9aYCXXsjf99aBCNCpHw4/H92W8BKscWzm2Wft5WfoCPjyHfAjt3yRci2y4BNVtnV0RJ5MHAAXiMSXPSsSSee7+FZgboRjLQve3ffG+28yF0Zb0kRA0DC/S76ny20QSKFqWU1T9HSkGjjsC7xpJXzXgwnJr0cjtEXqoc1u0B31EBnqjrpvjlQDb1LiKNHbbqgac8kZrgb8iCSOEvjPULXykJbRsz6BBzjF1mtvWpoeuNaTQve7FEcB+FIQ1dWpItpBvQNetTE6JK60cFLgWXcvsF0oY0+CV7DEAUUp4P8nUoHAXlSGW/XGlKu/q9fgrWfd0nTxKqV04cHAK90OE+69TZyUWFOugPxmVOp8DWEApQGKZDc5yMHB9gzuAbagdIHGSYEchHpB39BYoK3gHafiXyT6+LqOtiEmAI87+4ORMF1lCgbMfRiBt81CXULFf3AIZqrNQsK7dB6jVeBBED0bRQdl4Jg6LK7ZYgbKI9E0mZqvwNqkNnvXx3xp0eF3vOPze6sL3dWj3bEO636PABf/NblWp4/+R0Dm857g0Ko7kAwfRtjz6CjRUDyD8PK+/DuhBhxcZVYgifbNpY2jK5geuFw83Kl6ioHu5EwUtk7o8Jjy5AxzKVrsvi1eCJxOVbWpT4Z60DgXYU4iO6O71C9kKgxkWtPX8o2Cb7SucEQciFBk1XzEPpCSP7AMM5n4beFIIrVNQFEvVmFQQURRMhp4j0JFF57mkBotBDNDA6BBzaiKsi64DTMi26u+yUQZ0sZDRV2DMLy9zZkhcojMrKaW0JoLw5W+/DL7JbCsjOhWS9s/X0je17GhmL2BBYVesA6233Xi7NrBNYYBx0yXb2l0Qt3Vx6kNw7amXIredkBx3H82egumRmOYCD7G/ESJ2CLTU2NXkCzLWBaFwb7/UciN+hlNllhTgecoeIMVScMNxYuip8egFH6mQhoR6ChinaU2GrUmXEdhk6zXpmCNgXkG8wVHr3VcQdBzON13K8e65Bcva2UHbXW3eAc6oB1jtzZcmOzq67imWWOo37ABPAL0/bsB2+/ccjBI/lyetYwMXd3XPG9tOEoduse5ywrkC6C0ndbtwNySWT76bFh3J9i0iODnGh2ob65oCXyssypOmdMuzD7ISfkUbP/Bl0fGesb7JySwxBwjyXmSeDlRSLys1hvFhAQWbYmXay78HIOfE/izB35+OGW5xQQ5fLA8Lvg/rtZeNVzd4T3qTjnUXb0vo/xVm88jzZQ9DP2itWViRK+jLrFOdbvwFTRq67VXUfMI9rOBf3bm5B3uvoCmlcjkTECpSgQQXUCCMiemAm1ZjBhNCLKPwDjS0WvMPR5A3HdQT/WObE2ifuvDphIdhWjdjiYDK9bgZajD0OfmJq2+U2DEwb5Ba6wjE1ISkALFB4FcAQckaIY5sk2IYUAahtYzxoS0KHrlrBWsOL3ScCEhukaCs1jRNtC+lCr1aTV007t1RYwU3yNmk4j62lUnIurrnZWKpuTzkQCXNDHHLAuY974wTxkouoPOkqbPK+/eTs8QnaCjZ0iEnsNceNAygoH1jXYOkREAQ76t3jG4dLR3SITeOYNvcga/W5+xa1LjHU9C3DHNHaMW0CP9mjs2omlxUB3pp+ni0kHFhRVqQx2pizZGdEdoEMCm1nVXOHq5Z4z7n4JHYa2fVtqXTnqnT2IEpM02FIsnTHdBXa9Tz9t15nRHHKlKUPMGwWgo5WxozB5CXAaTtpQ0etOpEEy7b9gYawsqAalZNlBy2Ak/KXVqmr3NtmeqTTYzduqDWiP96liCU7YJ8ehF8EGncF49yCAhKiFVQC5qvNoqbFfHiVbVF9NHyVcX6Cfo8C1L05O+3y6fYBPkvbEW/z7Z8X8OQYalTv+JqHErpDBU0QYwypeIFGgiQ4bBZorFiq3FS97ph979Y/5G2mxUeDSpBIxHaPr/D+j/ZQdUeLFqT9XRjB+9pSJfTivsjuxlKEfveVoWF73RfdGxAl13I7weDfaW5dAh0hCPkgBc8s+FZZLwhS2w2yFlpCQcQr+R0Hks8d3P7V8Sonln2UJGwNJ0ulUizyus6YBnPnSIzB8Wcl11At9ebHXHM9M8GE34SAsZnMahRpn++yJxg0oR/cV2qKphVc2WhiKIJKMODGTzIvYCrJz6j/a1CQWXzYq9MZGi0N24QECDAiKFsKUSgi37pbxCpF+aiBSUGApR0E6aMliC6NoL9UX5lkhfNBH62vj4zNqTxdi+bKtuOPoLdUaZokhnNBEJ0zPP1h8si50FW9PWa6+4JuxOX3mBx7Pe4aQQdZR13yaBMfXIb4LgEToNhwFJ8AioeKZtvcYxOTQBp5pmWCZNT6L+Edxa04AT/iQFhEvLJISQkngyuhwYTGbQUFRFTw8hMRxfMMejaGOKSC9zlE4lU3ygCSQFuNyCSSUZqY3IhAZ2TTCnhT7mj0L/NbcOeCXcEEejPNWXXuYVGtwpaW99ZfoilP+Ee5P2Fbk82QB+1w1K689Um6nul6iPpsXLBhl0G8J20jCM7ZVfwNPj0jkaZVCMspkI1iJKCrK7jasUOwjCDjJQVM/SDKdq2e7r/oOgTopvC0JRBFv3egELTRFGDIERW8/Waxjsl21ixAFbVwloN75zt6hDeTka+3Sz2UNEyTExBeMN+7d+IBgGaLZufdu+81WYpxU3UdkyK3g6aUX4NDQdJKxQu2bNJIKN6mMWFrLvYKTKeKRHkuBcQJLF5qM14GLEsv5XeONuRhRruhuZq6a7qlHr2DpbQ/r8qdbnpzqLdbD3gYQ5wqYL4mhqjZCL8vnI5QM3vxmDHy3vcwiRSgKZHFPLO33TW1kOVaFnQ3wx9s+Fyz6MYjq++Uvr6sOYJqjRSlwTYeFEDJAxoOJmawHPq+mKMjFqkj65jpD9Iu7pJPsPBqTw9gl/Jt4no6Q3oPexjZC9EX3iwEj3wOUcfHF63r9yDM4GiDwC1peolDMl+q3vPh+Zopx4G8AYs0b/hT9X+QeGgLYOfhB9xUbU1G3bw0Gtze9gr7bHXHVlrQ5vYaqNYafBGKVsW7XaAasR+KwCjQRbJYj0hxZy1BPUxidPW7fvgt+nyw9a549s3P4CvKj8+JF387ONhQXRQkE3Xd1+2xQcREScULW/WcFYzHB98giWNyBc7qWL1KnUbwtHOtxKCQ5nTIgY43udMSFojO96xmRuljpVMoJXbx9gpkSAAg4k+PCFunbqNAPcUVDlk8l/76DqZ9zDSD07/NUQ0+QEtHZKhEUImN6Fn1tnz1KwiD61KBDo3CkoQhDYfEsGrS9+6x25sfHd9bXl+35gchroE0B/9h7t2I+eycIMHX3snfpcWJLzrSu/QCDkz457N59CBNgvvmOudL6/2zp3df0fD1mvQcTr9bv32hcftk5f6mFRzy6eoXbhPeBs69Y5CFZ0bHHt8Y/rj35+vnrmt4Wj618fWT9yo33869adS7A1Lt+jkdj7xYDrLNTyJms6Yb2i+r6GfY8E0xzZNKxGkurOuS9TYRNAQQHVxLl9+elp+8g/nq+ebl86BnK6XuKdONP69ArCFCCy8cVxagfmLV7wvrzQvgwBmeJtuPa/Axa9mSHR4v9VtVzVo4Gw+NQsu7S/YYPzGiSMg73KK6I2meYFZj08D5AHzRNFDZsYnZdVc1p1uMWt76KqHLil2v+O0NQE5sXE2/X7msUq4JBLom7P6Affst6XVzkwT7cu/9r+9jjEvz7yzDtxwfvyBmzKxc+9s59DRL0jDzduPsVIV37vNQuefUywSbyraoZa+zPYVcNcyrPQowQdgmfW9EBOIpG0zBAdKzQESl3kNva7VgNupqo+uyfJnl4qcj6T6lpWznYUV4a6Fk9HyvKCYKZS2w9MEMypZs0Iye+CEynq7Gv/O/A//8zTPQmH+dHXa0tnwfP8CRrs3Fv8GU7fjWvrTx+HwwdwiORyoaDc6PKzKzBJH8YDoJNFL3TBJ/2lCABmTtwxJHgUsAl7oqQmM7mcxP+nyINDqUTXKnImH4XvIIdvXPHBbLR4Ntu1eHQ55HTeX5GSPmGY76huFVDuBNir+rvqXVyMvJwZGohbP+inyNICBL3+9HF79Xp75eTa8n0MIXnau3B2Y2Gxdf0iHIS//dw6foft8AnZcW1rUucNRqaf4Z3WDFP/d3ZK03L+BQfud8PG6CMOhyMOiZRDNiDlovDOfv87775+YN/77+458PrbQMXQsw2+uZLBHuN3n4NojECohPtPCN+5NHIC+eeZ0xC8bCCkZsc5V/VZiagB3qvqsyEHDVWnlggwH+T6drcYblTCsKNqMhHYFyRSkCoBBa0CzZwKoawqhXZQeieUToSgQLcwlTjbjv666SYDmjaTktJ5GtU0tkRGym5RIivlwyXYMDu8NwQiElO8/Ki7rA6Tm92opAELiUKnpJnNrG7MvqbPJssSAdsJ+C8h+ZhSvHNZQRpJ0g07ESKjRA3BLwGPfxvo/iCaHrmYDCCEqb9mkMAlfdg0VAYcQzJ6GYh3kWS6z02JIGyU4oq54dXDgMEHFSkjZWmwbey1nDTADQ4zf0nnU3JDxac8bjIjwZuFkJiNv3Chr0YQ4258cWv9zE/PV2+sn/kJTOXw7RvE/1hd9pa/Bs+Di9e981c3bn/unT7pLay2Fj/2FlZpnNgekB59eaN97IeetaWF9q3V9q1zEGvi1DI/bK+9feD9N+CYwcIMq2k1IWHaa6+zNF3J5xMi7VC13AOwMbo6S2wf+wFGhYOh7/X+9+ChVtXWnapV05IZCJ0Cc0srHUEK6Rtp0Rl90vT1oVixnwzKuVR054hbb150o8XVDWFnWugir0BE0e/OsjIIdjkhz1i+V71CUC5XzucHc+Fy3ClfQWivUhkoZfVwOXDZR7uNnA26EBz4EgdzqtMRFwmPOlPJV4b1BMOH8CpCjKMRJjrXj51vffoAfNs+BDuFgb2wj5a+Xv/mpPfoflfyUptCk7k9tq025Ypt1ZPzhMp8CwRclh+WGKuZRBB3j3ifBR+N+LK2a5EBhRWZ27oVu9AR2ApCUPYSeQDz1c58GaIOyekMPAliLg3CVPnKde/0r3E2dRFGwd93mq1yv6fgTbVc01VbIKz+Is/AP1UuQwcPChz89ChT38new2XvwRJlqLzFa9SzKGXawMXoJxdgpZCzWlu94S1eB77gy2/aRx56t06yy12wMUSTXVi27s5DNfTHjg7Y5ZCTbPDsOUL6MgpVWDbFD3A7B94ze0mQPYY+ZSGlS1yZijURdqSZDp/vTB7d3jdkzd/tAMmJmlVSa3vYe0VNhlAI0BQQAHmhnEggJXYOV0oD2lBCyA9RLZAAdEvg8lyTbdw3uRAFwxtOil5JOwaVZosaFxtXdKpglaccZnN66BC1yIxmU9NSKLGbW5oKTzXovrn868bNk97iA7pJvQeP13+8C9to6evWox+95a9DbIzh6vV453kxkW3Q0BBetYFPy9hFFLcORnHC0E2usHWgP9/sueBKpCERrdCQNYmZTcLJ4XKkw9vw1rSDPbMLmWbvQFeWHUFwtnSL2zlEcYATVctxQwOMhmYRIXL4hRzyduu1GyiiQZRx1n74ZN+nckyIdZRmg1Hz5NY+RbexzJMwm0mYzWTXZZ4Uoaibbuci0wodFk4aWjdpqWKIdFh/dgtIB/C2vMJ2PbXz9G5+AYEcVz5pfXa8dfzO2vKX7ZVPmfFnL3Pcvn7kxsbNk61b368vf0cR6cYXt70vr258sow8/mng+r+8sbZ8ElHoR+0jD/HEcKEBvkFgbO2m8S38zanLKkqA2EdJhKo4rbWlL9vfPdg49sRbfLD+zZHWmQvty+junrtyZZKtMxe8xz95pxbCnpyFJWFhNFjkDAyWwUngoEiJFinRIqWoa2itbuBbloYqg5a1UZIxxGdmc5wNbHgIaWcQaUNjqXD7rjVVruJzGR+xgbk+/xDjpwPsIulCZELmnjzEsPLGdzNmKZ3JSOl8Bvl9VHApcl6hF0WKcjedth4k8lC2a0vpbKglYVAifxwMKS3TsCG53GbXT92a1g9YAH64glS5ydKhTUjH5WuU/PQQK3042K4ogW0vP/P991KhMntMAE7omXi5wztypxdkbuR+kGkuqAaRv2YMYwhF2GzQ+qyEnTTpn7muL4jowFKbWHtFbbx2uP7hirmX/AGlt7qa4jYSlXygFCcTLheSfYRyui6lgkumdCxlGtPT8UsZfeT0O9+1RCi8F1+djvco4fsWoF/fJvQxXgUGqahvDn1BWKcMSWklI8npIf+Eda6DIg/9p6wEl6gxbQXaiSJptbZycf3ZLdQwfdRJbhtIUuFNF14OeuGTwyCCcDtp7CGRxh7qoLGHOmjsoe3T2EMRfD0gENlBxBOc3MbNp3Tq7MmSKyM9JBzVDsoXBJoUOYbWJUyLD2rDSmkgsfnKhanxtJzfjA6PH0wosF2EUAtNSzeFSQEORRNpoAz4e3OMU3PDe7jo3f/Me3aM6qyAJVv6mmoUYgIxp+UMD3WJwJazDPQ1ayLdSJpBDG5FzkfjfmlGfR/cxuJduSN0J5r0Od9uGiy30BHGT92HVy0wRtBY1/VAjJfYWa7oOhO/YYgxdV/qRRbItrdcny5rIFqkGi57hr2p8JD65CiB3CRUxd/mWeDaTGTgaGALDK5KCkLoV3koWiLA94jfeLthtBdy4U0jLKToSGgMqkyxe2kULQWl0/JALo5x0Ix6hEbyx9JlE1CdMVzkjv+oFeOkYlgyo457ZAD3SCp0OEMTpa9jY6bHolHlt1eJC7wCuLH6gxkM7JwZEqN0o0sC05pJAqk5MKRQD/62ak4CilNSXJzvv0dqr37SOvGF99Gqd2kpspGQoMZIU1/+nWmp8LB6J85QrL22fL/1+RJoVOkhvnkdj/X59Ud36AsAYCX+vgxZFx9Quah3ftk7fTKELCK7ohPtqJsftbJVg0M2oLzQ+aK7hqTlodx2EKHYa9mqvWhPL9pFnJJtOJdK/I4ZUh3f70f1gL4vHPF+uOadOLN+9uMwTgRrSNZPVs5sSQbylQJ0+HuIQTGdUyIYQecNnHOEFsHIOTwnvioPnPNGR1UeMOeNOPIqGaafTTyp+H5UkJdsAgN5KBcKpRsFgB+o9EWWupcMdqxzx3APb3V7UK9a3rOTvnEPPcHerZPtiw8wdNzn4g3N7mfqqdA/VOmcgDZrM2GSaVCi5VGHr4iXRBfMBy0ggh8uCsx+66e73tnPvPvnISjcrYXWmYvtW6vMpxb3Bh9uEHQCQWNpEFEz6T+70kKkXslmNhP+8qIRCn7Qx96HDsUyvSEaI47E6FIvfvb0JUrHvddVgKtuXyRro7fxsCKcLgSdezfdE+KExW9bt86AJvzG8fbFByBSuQvSIO/BSRCenl9eW7qA4h9m/dG6+tF2sHha6USKYe5h85PFFg0u6OEcCgnySqqLQKE203Xr+dqoFA/d9oZh6ntVp5o8mAFiKCPnxjulJ8lQklhpvLvEnQu3I7gkstnCF2RXxDK8CVqVsy98ffSS3FY45bCPN+gbGXpZbIu0oQTctibGyC44tAWmngKB0b/yDmHIKwPxx7pcJh1FNr9VguJdrxexyCb3TIRvbn1+qv0DSFrXn30EgahWr3snToe0EmUVBBgxSokYFjrEi8azvVvw19nNdVjZDv56YPv8dW4T/jqErruzLwOyEmVOBvLbZ1+4W5Q/MfXSJvfBlrg/PGRjQhwxInrBxn5slGQ7sf/27gU8eUk+5kOHsK9Dh2i0vTHABTGaCdXUmMaBb0VTIrMF3K7NAr0yCpScrVgTEgcJ1zvxifjP/jSjXvj9jJcURFMxCsSfy26SUxSFvwRLCus9rCiCJ4ICl0SAf1WsEApYRNkhIFYy3K2ZqE1BWHQoUxq2geqUhm2Ieker5DAXc2gbE3/wynDuoNkUlOeanVmlUEbsU5ZtsLuQSBNSmmLKbBrL9GJKL5ZJYxk/RbBoh55qqgM4MDkL4XsVaACqiEbqURdHdNzUy9GsQkaILc+mYTVm0wT87cyih/omzWliTpPmNJXO6HUxLpRKzr+u8c5YgEXuVxSMBGL9igbQF5AeLT02StKDSoqUbF2dFOMSxnGmELgE+DNQpaP2Ip2Rc5wBp1IpsKOUqZwoLacxYt6fjFldS9LXdI1Z0vOmUbYtx6q45D31Nd3okZym4+r1vilDclTT6XN026iEmT2wFdtTMyZMDACCpumJop/ziurocLmg80OrkSh2Cv/Lshk8k4IPeNwcKQeEOl5luupM2foBsAl2U8yOuJekwVAWLtfBSL0aRpD1d+QuMAYEvB/iknBbJulun+nPSKTWBEjBxmafQI/HScDp7uw4MlirqRSgHf+M0MR0gbYmapmjJMKAnC92FZkPSFkprUjycCbCdNPCFDI4fBh4agsJhcyEb0DhDoO8BjdIZ62uzeJOZQ5wt1KU88XGN4JC4KsceN/y0wNnplnclv9c+BoewPoFRMMPtufTmRfeu797525rP+bZdgzzbVYDA1Yd5LA6iNAU8WVuXBJSOabNkT5SHZfEan4NHqg6x6tgkGrWjN8CLdUXLUVbHBc4YqdhuYGrsAjCPFjDxR9HvNlwnVRITURPUU04RBAlRCK1jnM0z7vhDRYZiuPbhXq9alidRF/HgYNSB5Vx4dBhSnqcdj6b9ksEJ5CXCB3DTvYnWZYZbT8Ad3RZDi56eO8NopIUPzFdGLkBOfNCJ7nzHLPRsx/pELcWEv0Jo/MtbEG1HVXhRg70Zu3HC97EEx9vY7i2tOI9/RZcSsVY0dVUxz3ALkLfhK5mWY2kK7g8w1Ipv7DoTRbjyPi3Wl6RCAR9pxVYBAGxEvQ5Y9mTIe9m0Ifvrz41zx3V84IsopOvl+WxOIA21Gx1YoJ9iELtPjLl6PZr4JJ6DAhB2OYQPqQXJOKKoijDoJ5xu/XhR9V4+eWw3+7UPDMuYx7zXdJP0oqidIyWy8UX2jd/8U58v/7k++erN+nTLfDBfPtz+j5r/dGdjRuL+E7sfuvzUxsfn/Fu3aPS9Ph3dd7jn1srH9Fqz1dP0xapDK517de11RvCU7MzEVU2C7mGauhQ1LXAFFcI9z5L7d9C7/B4lHhUYQsv8njUeNRpM9VB++737ZWP0Db6BoUAGNbgNL1vzrVXTnu37rV++Nva0g+0cxF+IUW87wqXDa+PDi+F0Q2Q8wmXaLISza4l5liJOVZCnP8s7JGOrvCVw1AxKNYMign9dRSbC4oJnYaKdZ03ZqAvWBp7kVq2BkEYmGtBFhPywyndcfeYRh1jA/zJVut6Eg5yl+dua8tfri1/HIcS/CPFepDwCPv+K0F8AZyLItGSuvYWfVobjR/egFNcBwOEZuDQv6QLTZWgnbQ+HOvcHyNqxJkfbm0oF2/2h2IIjYwAl9elESYbiH1U8a+VEtii9CK2v3QW9IZpX8A2FLEa4w1Umw3LTdZhryIDXm/ir2bYmfUIsQEDwI+SlpqnoNeK/noUBeOX/7Dt4zZNF3/nRIY3m8hksTNQKmRFHifYeu0dy4EIG/OiI5Uy0sTTYPz0CrxLMcyJV2vwMg4NyEOvSw7q03IZ8/476cOqck2vuBLx09/j6a7VGGfvqaZj4pA1LANoXc2agUg18J41FDzoID1C49QqjI3avzb1aZk5yIHdk9lcEg82FYCMH//c/mbFJx/4YYcn48zTTChMrVjEtiCEWJj4BnpdPOtFoVqAHGDRIIRJ1ai4/01vgqFBYFDN1su/skdJcJX7RARQqAwWxQALUVJkOhqHhQ+avzyaBjH7OxTSr6oNd8rWAXYM9q9rfkCjzZYIOn3xJeJDiTigh+sVNzvMDWk+fJmJux6T0uPFkAiCLcIoW6mw4QwuKRkl4ttvn2YAFfzS1faV897tS63PTzHl+7NPW58/oo8dmPqe3soPHrdvL8BNFXG6DjR4OqeAUhakg2A4UFbre6m3aLFkuekr8sqWk2yqMymIsucngv0BJEarNTJiNQzwBhWDZKhIkyNVbaRZmjMSsYEK6XOaM8WuBqY+TeUt/uxd+mjj1GK4salZ1gTZBZ1LZAopH/yFrZd5VlFobG3pbFxjM7NoCzJL+omTkshMEz+b+BlMghEbo1B8F8ymF0ruIlMB7QWZmBSQXX75Ob/8XKhNTslNsGY4BTfB2uCU2wSSbME+Wlu6EDxae3SndeZcSHxAkQMnp7VZ+ixYyQdB+fybrS8tZ0OCefykxXphw7OqYG/CWqcnu3dUiIAwm+L2XPjpo5gOrBCOARv1CRo8/OxAV2itjwJlpkTz3XRXOyLLcnwCrJ5cnrId9EUNIbg5nkBOb8JWS4ntYJWpxu/HKRQdMKyM4TQQeiMkx9GD6ANBmDX3kyCIsqN0XzGOvgujWluH/iLYdssJ13QV8SiPCRzyiB6FdtfGtFIN/aoIDW0rPuQmTZape4O6bk7xwL66DJ4jdNPdS9/7JVNda89Udb0WXkq4YSLVi9tZYpo/B6a8gGoxDTUyIZVXRjhYWYkWYBJmfbaR7NPBB1TNVd9jpww0GGL7Nmue9JO5dLGD27IxrCxIBPW+LDLbguUKtaug3Cc4dln5amP189bnp9aWzrVvHN84+jfwmnb08drSMr1b6Ms58s+Fy/9cuEy8xQuti/f8+2n9wVfe0wXvk29b57+l72Rb509tfHyaNkavLmzsgnf2XijSiHgnpTtvJE7EQimYDeknNpRyQvkveF/97tvqd9xVXS+r33FVdb2rxJsKKRLQxuIL/11kkt9ZSJeAUpZnFEMig964u0sogewyv8CE9LmgZuct9jvuMJzkd+e8Cz+Dr5Yrp8ElDW694B47HOdmRiLzpKE6jjGtF6hbIBZh23eh0nngJ/VmJ9HOiHI/dOM+p6w2giceyIUGrm5TvlObYuhu3TogZfewjJFnDKHR7LFta+YNveKiWrgj510wikmk2LMVwZdkqsM1GM+vGKb2uqnps2LIDd/OTZBlfwAqbIGi7do5FEyCy950irwUGYcIJVYOjnXUh2bXimjCQEZAo/uBzz10x9Oh65M1ePCDceqnMiysEafTj1dxsHPKrjHNne8gkbFZqPnUfPcxbVpRRj158C4JN/CMYWrUNU1k89o6vEgSLk+aELObNm1Gt23LjqNfqpvG7zRYIBNCqpyQYjE9EiwYQoLlRuJnrh+/0br1/cblT9cfPHi+egNd8U3Ldd1x1AnqbfC/sjQQ/JsWp0c6IvBdeuCdvRcVf/kw+OMfIhFetxffNRLdNS5AazqvbBWeNRyC9Y9/EGNbh6O1wog3k/tF/YfB0lig7LMmkomDzHk7hlUmA3vHN4+mSGNKxgaxpHbfrEQ4nCJtgoWTgiGM9Dtl22i4Y/AT/Ofgj6pbr4398Q//C+tpdTU48wAA';

    let vizCache = '';
    let vizPromise = null;
    /* 最近一次成功拿到的星图数据 + 它的「戳」。
       为什么要缓存：切全屏会重挂载一次，重挂载时万一拿不到 sessionId 就会退回内嵌数据——
       而发布版的内嵌数据是空的（为隐私抹掉了），于是"点全屏就变空白"。
       有了这份缓存，重挂载先画上次的数据，不会空白。 */
    let galaxyCache = null;
    let galaxyStamp = '';
    function inflateB64(b64) {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      if (typeof DecompressionStream !== 'function') {
        return Promise.reject(new Error('当前环境不支持 DecompressionStream'));
      }
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      return new Response(stream).text();
    }
    function getVizHtml() {
      if (vizCache) return Promise.resolve(vizCache);
      if (!vizPromise) {
        vizPromise = inflateB64(VIZ_GZ_B64)
          .then((t) => {
            if (!t || t.length < 1000) throw new Error('解压结果异常（' + (t ? t.length : 0) + ' 字符）');
            vizCache = t;
            return t;
          })
          .catch((e) => { vizPromise = null; throw e; });
      }
      return vizPromise;
    }

    /* ================= 渲染引擎（内联自 lib/render.js） ================= */
function mountGalaxy() { throw new Error('本构建未内联 canvas 引擎（视觉走 iframe）'); }
    /* ================= 渲染引擎结束 ================= */

    function toBytes(v) {
      if (!v) return null;
      if (typeof Uint8Array !== 'undefined' && v instanceof Uint8Array) return v;
      if (typeof ArrayBuffer !== 'undefined' && v instanceof ArrayBuffer) return new Uint8Array(v);
      if (Array.isArray(v)) return Uint8Array.from(v);
      if (typeof v === 'object') {
        const ks = Object.keys(v);
        if (ks.length && ks.every((k) => /^\d+$/.test(k))) {
          const a = new Uint8Array(ks.length);
          for (const k of ks) a[Number(k)] = v[k] & 0xff;
          return a;
        }
      }
      if (typeof v === 'string') {
        const el = v.length;
        if (el > 2 && el % 2 === 0) {
          try {
            const bin = atob(v);
            const out = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
            return out;
          } catch { /* 不是 base64，按原文 */ }
        }
        return new TextEncoder().encode(v);
      }
      return null;
    }
    const describe = (v) => {
      if (v === null || v === undefined) return String(v);
      if (typeof v !== 'object') return `${typeof v} (${String(v).slice(0, 40)})`;
      return `${Array.isArray(v) ? 'array' : 'object'} {${Object.keys(v).slice(0, 8).join(',')}}`;
    };
    function unwrap(r) {
      let v = r;
      if (v && typeof v === 'object' && 'ok' in v) {
        if (v.ok !== true) {
          const d = v.value && (v.value.message || v.value.code)
            ? (v.value.message || v.value.code) : JSON.stringify(v.value).slice(0, 160);
          throw new Error('RPC 失败：' + d);
        }
        v = v.value;
      }
      return v;
    }

    /* ---------- 读 memory/.galaxy.json（viz.py 生成，与 viz.html 内嵌数据同一份） ---------- */
    async function fetchGalaxy(wf, sid) {
      const P = 'memory/.galaxy.json';
      const errs = [];
      try {
        const raw = unwrap(await wf.readBytes(sid, P, {}, undefined));
        const payload = raw && typeof raw === 'object' && 'data' in raw ? raw.data : raw;
        const b = toBytes(payload);
        if (!b) throw new Error('data 形态不认识：' + describe(payload));
        const text = new TextDecoder().decode(b);
        try {
          return JSON.parse(text);
        } catch (e) {
          throw new Error(`解析失败（${text.length} 字符，开头 "${text.slice(0, 40)}"，结尾 "${text.slice(-40)}"）：${e.message}`);
        }
      } catch (e) { errs.push('readBytes: ' + (e && e.message ? e.message : e)); }
      try {
        const raw = unwrap(await wf.read(sid, P, { offset: 1, limit: 5 }, undefined));
        const t = raw && typeof raw === 'object' && 'text' in raw ? raw.text : raw;
        if (typeof t !== 'string') throw new Error('text 形态不认识：' + describe(raw));
        return JSON.parse(t);
      } catch (e) { errs.push('read: ' + (e && e.message ? e.message : e)); }
      throw new Error(errs.join(' ； '));
    }

    let wfSvc = null;
    let sessionsSvc = null;

    /* ---------- 星图「戳」：几十字节，用来看记忆有没有变过 ---------- */
    async function fetchStamp(wf, sid) {
      try {
        const raw = unwrap(await wf.readBytes(sid, 'memory/.galaxy.stamp', {}, undefined));
        const payload = raw && typeof raw === 'object' && 'data' in raw ? raw.data : raw;
        const b = toBytes(payload);
        return b ? new TextDecoder().decode(b).trim() : '';
      } catch (e) {
        return '';   // 文件不存在很正常（还没写过记忆）
      }
    }

    /* sessionId 的三条来源：props（conversation.view 有）→ sessions 服务（侧栏也有）→ boot/URL */
    function currentSid(props) {
      const p = props || {};
      for (const c of [p.sessionId, p.session && p.session.sessionId, p.session && p.session.id, p.id]) {
        if (typeof c === 'string' && c) return c;
      }
      try {
        const svc = sessionsSvc;
        const snap = svc && typeof svc.getSnapshot === 'function' ? svc.getSnapshot() : null;
        const cur = snap && (snap.current || (snap.state && snap.state.current));
        if (typeof cur === 'string' && cur) return cur;
        if (cur && typeof cur.id === 'string' && cur.id) return cur.id;
      } catch { /* ignore */ }
      try {
        if (window.__DSH_BOOT__ && typeof window.__DSH_BOOT__.sessionId === 'string') return window.__DSH_BOOT__.sessionId;
      } catch { /* ignore */ }
      try {
        const q = new URLSearchParams(location.search);
        for (const k of ['session', 'sessionId', 'sid']) { const v = q.get(k); if (v) return v; }
      } catch { /* ignore */ }
      return '';
    }

    /* ---------- DSH 里的可视区修正 ----------
     * composer（底部输入框）浮在 conversation.view 之上，盖住画布底部 100~140px。
     *   SAFE_BOTTOM 132px   —— 图例/侧栏让出这段；同时作为"可视带"要扣掉的高度
     *   CENTER_Y    'auto'  —— 不再写死百分比：按「画布矩形 ∩ 视口，再扣掉输入框」算出可视带，
     *                          把内容包围盒迭代对到带中心。槽位比视口高、被别的东西撑高、窗口缩放都不出错。
     *                          （写成数字则退回固定比例，0.5 = 模板原样）
     * 控制台临时调：window.__MG_SAFE_BOTTOM__ = 120；window.__MG_CENTER_Y__ = 'auto' | 0.44
     */
    const SAFE_BOTTOM = 'auto';
    const CENTER_Y = 'auto';
    function viewOpts() {
      let sb = SAFE_BOTTOM, cy = CENTER_Y;
      try {
        const a = Number(window.__MG_SAFE_BOTTOM__);
        const raw = window.__MG_CENTER_Y__;
        const b = Number(raw);
        if (isFinite(a) && a >= 0) sb = a;
        if (raw === 'auto') cy = 'auto';
        else if (isFinite(b) && b > 0.2 && b < 0.8) cy = b;
      } catch { /* ignore */ }
      return { keys: 'host', safeBottom: sb, centerY: cy };
    }

    /* ---------- 临时自测探针（DEV ONLY：发布前删掉） ----------
     * 把"引擎以为的几何"和"真实 DOM 的几何"一起打到本机静态服务的访问日志里，
     * 这样调位置时不用问用户、也不用看屏幕，读 http.log 就知道差在哪。 */
    const PROBE_URL = '';
    /* 引擎出错时"当场"上报（组件崩了就没有下一次探针了） */
    try {
      window.__MG_REPORT__ = function (tag, stack) {
        try { probe('stack:' + tag, stack); } catch (e) { /* ignore */ }
      };
    } catch (e) { /* ignore */ }

    function probe(tag, extra) {
      if (!PROBE_URL) return;          // 发布版没有探针地址，直接不干活
      try {
        const inst = window.__MG__;
        const d = inst && inst.debug ? inst.debug() : {};
        const hit = (y) => {
          const el = document.elementFromPoint(window.innerWidth / 2, y);
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return {
            cls: (el.tagName.toLowerCase() + '.' + String(el.className || '').split(' ').slice(0, 2).join('.')).slice(0, 40),
            top: Math.round(r.top), h: Math.round(r.height),
          };
        };
        const chain = [];
        let n = inst && inst.el ? inst.el.parentElement : null;
        for (let i = 0; n && i < 6; i++, n = n.parentElement) {
          const r = n.getBoundingClientRect();
          chain.push((n.tagName.toLowerCase() + '.' + String(n.className || '').split(' ')[0]).slice(0, 26) + ':' + Math.round(r.height));
        }
        const p = {
          tag, d, chain,
          build: (function () { try { return window.__MG_BUILD__; } catch (e) { return '?'; } })(),
          slots: (function () { try { return window.__MG_SLOTS__ || []; } catch (e) { return []; } })(),
          mgErr: (function () { try { return [...new Set((window.__MG_ERR__ || []).map(String))].slice(0, 4); } catch (e) { return []; } })(),
          stacks: (function () {
            try {
              const s = (window.__MG_ERR_STACK__ || []).slice(-2).map(String);
              if (extra) s.push(String(extra).slice(0, 700));
              return s;
            } catch (e) { return extra ? [String(extra).slice(0, 700)] : []; }
          })(),
          bottom40: hit(window.innerHeight - 40),
          bottom8: hit(window.innerHeight - 8),
          scrollY: Math.round(window.scrollY || 0),
        };
        const url = PROBE_URL + '?p=' + encodeURIComponent(JSON.stringify(p));
        try { const im = new Image(); im.src = url; } catch (e) { /* ignore */ }
        try { fetch(url, { mode: 'no-cors' }).catch(() => {}); } catch (e) { /* ignore */ }
      } catch (e) { /* ignore */ }
    }

    /* ---------- 视图：一个容器 + 引擎自建的 shadow DOM ---------- */
    function GalaxyView(props) {
      const boxRef = useRef(null);
      const [err, setErr] = useState('');
      const [ready, setReady] = useState(false);   // 首帧淡入：挂载后再亮，避免启动闪烁
      const [viz, setViz] = useState(vizCache);    // 解压后的 viz.html；已缓存则首帧就有
      const [galaxy, setGalaxy] = useState(galaxyCache);  // 先用上次的数据，避免重挂载空白

      /* 解压内嵌网页。一次解压，全局缓存：切标签、重复挂载都不再解。 */
      useEffect(() => {
        let alive = true;
        if (!viz) {
          getVizHtml()
            .then((t) => { if (alive) setViz(t); })
            .catch((e) => { if (alive) setErr('星图没解压出来：' + String((e && e.message) || e)); });
        }
        return () => { alive = false; };
      }, []);

      /* 星图数据：优先读当前工作区的 memory/.galaxy.json，读不到才退回内联的那份。
         这样换工作区、增删记忆都能立刻反映出来，也不会把别人的记忆画出来。 */
      useEffect(() => {
        let alive = true;
        (async () => {
          for (let i = 0; i < 12 && !wfSvc; i++) {
            await new Promise((r) => setTimeout(r, 200));
            if (!alive) return;
          }
          if (!alive || !wfSvc) return;
          const sid = currentSid(props);
          if (!sid) return;
          try {
            const D = await fetchGalaxy(wfSvc, sid);
            if (alive && D && Array.isArray(D.nodes)) {
              galaxyCache = D;
              setGalaxy(D);
              galaxyStamp = await fetchStamp(wfSvc, sid);
            }
          } catch (e) { /* 读不到就用内联那份，不打扰用户 */ }
        })();
        return () => { alive = false; };
      }, []);

      /* 记忆变了就自动重画：每 10 秒读一次「戳」（几十字节），变了才去拉完整星图。
         没有这一步，AI 写完记忆你看到的还是旧图——真机踩过。 */
      useEffect(() => {
        let alive = true;
        const tick = async () => {
          if (!alive || !wfSvc) return;
          if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
          const sid = currentSid(props);
          if (!sid) return;
          const t = await fetchStamp(wfSvc, sid);
          if (!alive || !t) return;
          if (!galaxyStamp) { galaxyStamp = t; return; }
          if (t === galaxyStamp) return;
          galaxyStamp = t;
          try {
            const D = await fetchGalaxy(wfSvc, sid);
            if (alive && D && Array.isArray(D.nodes)) { galaxyCache = D; setGalaxy(D); }
          } catch (e) { /* ignore */ }
        };
        const id = setInterval(tick, 10000);
        const onVis = () => { if (document.visibilityState === 'visible') tick(); };
        try { document.addEventListener('visibilitychange', onVis); } catch (e) { /* ignore */ }
        return () => {
          alive = false;
          clearInterval(id);
          try { document.removeEventListener('visibilitychange', onVis); } catch (e) { /* ignore */ }
        };
      }, []);

      useEffect(() => {
        if (VIZ_GZ_B64) return undefined;   // 内嵌网页可用时，canvas 引擎根本不启动
        let alive = true;
        let dispose = null;
        const sid = currentSid(props);
        (async () => {
          for (let i = 0; i < 15 && !wfSvc; i++) {
            await new Promise((r) => setTimeout(r, 200));
            if (!alive) return;
          }
          if (!alive) return;
          if (!wfSvc) { setErr('拿不到 remote.workspaceFiles'); return; }
          if (!sid) { setErr('拿不到 sessionId（可稍后重试，或用顶部「记忆」标签看完整星图）'); return; }
          try {
            const D = await fetchGalaxy(wfSvc, sid);
            if (!alive || !boxRef.current) return;
            const inst = mountGalaxy(boxRef.current, D, Object.assign(viewOpts(), props && props.compact ? { compact: true } : {}));
            dispose = () => { try { inst.dispose(); } catch { /* ignore */ } };
            try {
              window.__MG__ = inst;
              probe('mount:' + ((props && props.host) || 'view'));
              setTimeout(() => probe('settled'), 1500);
            } catch { /* ignore */ }
            /* 引擎挂上后，等两帧再亮：第一帧不做透明闪 */
            requestAnimationFrame(() => requestAnimationFrame(() => { if (alive) setReady(true); }));

            /* HUD 上的「全屏」按钮：进/退全屏（注册/注销 main + layout.selectPanel） */
            try {
              const sr = boxRef.current && boxRef.current.shadowRoot;
              const hud2 = sr && sr.querySelector('#hud');
              if (hud2 && !sr.querySelector('#mg-full')) {   // 已启用：现在是 iframe 渲染，试试全屏会不会白
                const btn = document.createElement('button');
                btn.id = 'mg-full';
                btn.type = 'button';
                btn.textContent = '全屏';
                btn.title = '切到无输入框的主区视图';
                btn.style.cssText = 'margin-top:9px;padding:6px 12px;border-radius:8px;border:1px solid #232b3d;' +
                  'background:rgba(12,17,28,.82);color:#b9c3d4;cursor:pointer;font:12.5px/1 "Microsoft YaHei",system-ui';
                btn.onclick = () => {
                  const on = !window.__MG_FS_ON__;
                  window.__MG_FS_ON__ = on;
                  const ok = (typeof window.__MG_FULLSCREEN__ === 'function') ? window.__MG_FULLSCREEN__(on) : false;
                  btn.textContent = on ? '退出全屏' : '全屏';
                  if (!ok) btn.title = '当前 DSH 版本未提供视图切换 API';
                };
                hud2.appendChild(btn);
              }
            } catch (e) { /* ignore */ }
          } catch (e) {
            if (alive) setErr('数据没拿到：' + String(e && e.message ? e.message : e));
          }
        })();
        return () => {
          alive = false;
          if (dispose) { try { dispose(); } catch { /* ignore */ } }
        };
      }, []);

      // 首选：直接内嵌已经调好的网页版（渲染完全交给 viz.html，不再自己画 canvas）。
      // 这样闪烁 / 容器高度 / 输入框遮挡三类问题一次绕开。
      if (viz) {
        /* 有 live 数据就把它塞进 iframe 的 window.__MG_DATA__（viz.html 优先用它），
           没有就让 iframe 用构建时内联的那份。 */
        let html = viz;
        if (galaxy) {
          try {
            const json = JSON.stringify(galaxy).replace(/<\/script/gi, '<\/script');
            const inject = '<script>window.__MG_DATA__=' + json + ';</script>';
            html = /<head[^>]*>/i.test(viz) ? viz.replace(/(<head[^>]*>)/i, '$1' + inject) : inject + viz;
          } catch (e) { html = viz; }
        }
        return h('div', {
          style: { position: 'relative', width: '100%', height: '100%', minHeight: 320, overflow: 'hidden' },
        }, [
          h('iframe', {
            key: 'viz',
            srcDoc: html,
            title: '记忆星系',
            style: { width: '100%', height: '100%', border: 0, display: 'block', background: '#03040a' },
            sandbox: 'allow-scripts allow-same-origin allow-popups',
          }),
          // 全屏按钮浮在 iframe 之上（iframe 铺满，按钮 z-index 更高才点得到）
          h('button', {
            key: 'fs',
            onClick: (ev) => {
              ev.stopPropagation();
              const on = !window.__MG_FS_ON__;
              window.__MG_FS_ON__ = on;
              try { if (window.__MG_SET_FS__) window.__MG_SET_FS__(on); } catch (e) { /* ignore */ }
              try { ev.currentTarget.textContent = on ? '退出全屏' : '全屏'; } catch (e) { /* ignore */ }
            },
            style: {
              position: 'absolute', right: 14, top: 14, zIndex: 999,
              padding: '6px 12px', borderRadius: 8, border: '1px solid #3d5480',
              background: 'rgba(90,169,255,0.18)', color: '#dbe8ff', fontSize: 12,
              cursor: 'pointer', fontFamily: 'inherit', backdropFilter: 'blur(4px)',
            },
          }, window.__MG_FS_ON__ ? '退出全屏' : '全屏'),
        ]);
      }

      return h('div', {
        ref: boxRef,
        style: {
          position: 'relative', width: '100%', minWidth: 0, height: '100%', minHeight: 320,
          boxSizing: 'border-box', overflow: 'hidden',
          opacity: ready ? 1 : 0, transition: 'opacity .26s ease-out',
        },
      }, err
        ? h('div', {
          style: {
            position: 'absolute', left: 20, top: 20, right: 20, zIndex: 9, padding: '12px 14px',
            borderRadius: 10, border: '1px solid rgba(255,79,99,.35)', background: 'rgba(30,10,16,.9)',
            color: '#ff8a97', fontSize: 12.5, lineHeight: 1.7, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
          },
        }, err)
        : null);
    }

    /* ---------- 错误边界：任何 React 层异常都不许把整块视图变黑 ---------- */
    class ViewBoundary extends React.Component {
      constructor(p) {
        super(p);
        this.state = { error: null };
      }
      static getDerivedStateFromError(e) { return { error: e }; }
      componentDidCatch(e, info) {
        try {
          const stack = String((e && e.stack) || e) + '\n' + String((info && info.componentStack) || '');
          (window.__MG_ERR__ = window.__MG_ERR__ || []).push('boundary: ' + stack.slice(0, 300));
          if (typeof window.__MG_REPORT__ === 'function') window.__MG_REPORT__('boundary', stack);
        } catch (x) { /* ignore */ }
      }
      render() {
        if (!this.state.error) return this.props.children;
        const e = this.state.error;
        return h('div', {
          style: {
            padding: '14px 16px', color: '#ff8a97', font: '12.5px/1.7 Consolas, monospace',
            background: '#1a0d12', border: '1px solid rgba(255,79,99,.35)', borderRadius: 10, margin: 12,
            whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: '80%', overflow: 'auto',
          },
        }, [
          h('div', { key: 't', style: { fontWeight: 700, marginBottom: 6 } }, '记忆星系：渲染出错（画布已停）'),
          h('div', { key: 'm' }, String((e && e.message) || e)),
          h('div', { key: 's', style: { opacity: .7, marginTop: 6, fontSize: 11 } }, String((e && e.stack) || '').slice(0, 600)),
          h('button', {
            key: 'r',
            onClick: () => this.setState({ error: null }),
            style: { marginTop: 10, padding: '5px 12px', borderRadius: 7, border: '1px solid #3d5480', background: 'rgba(90,169,255,.14)', color: '#dbe8ff', cursor: 'pointer' },
          }, '重试'),
        ]);
      }
    }


    function PanellistView(props) {
      const [st, setSt] = useState({ phase: 'loading', stats: null, pending: [], total: 0, err: '' });

      useEffect(() => {
        let alive = true;
        (async () => {
          for (let i = 0; i < 15 && !wfSvc; i++) {
            await new Promise((r) => setTimeout(r, 200));
            if (!alive) return;
          }
          if (!alive) return;
          if (!wfSvc) { setSt({ phase: 'warn', stats: null, pending: [], total: 0, err: '文件服务未就绪' }); return; }
          const sid = currentSid(props);
          if (!sid) { setSt({ phase: 'warn', stats: null, pending: [], total: 0, err: '' }); return; }
          try {
            const D = await fetchGalaxy(wfSvc, sid);
            const nodes = (D && D.nodes) || [];
            const pending = nodes.filter((n) => n.bucket === 'pending').slice(0, 5);
            if (alive) setSt({ phase: 'ready', stats: (D && D.stats) || {}, pending, total: nodes.length, err: '' });
          } catch (e) {
            if (alive) setSt({ phase: 'warn', stats: null, pending: [], total: 0, err: String(e && e.message ? e.message : e) });
          }
        })();
        return () => { alive = false; };
      }, []);

      const wrap = {
        width: '100%', minWidth: 0, boxSizing: 'border-box', padding: '12px 12px 16px',
        display: 'flex', flexDirection: 'column', gap: 8, overflow: 'hidden',
        color: '#cfd7e6', font: '12.5px/1.65 "Microsoft YaHei", system-ui, sans-serif',
        background: 'linear-gradient(180deg, #0a0e18, #070a12)',
      };
      const row = (k, v, c) => h('div', {
        key: k, style: { display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 },
      }, [
        h('span', { key: 'k', style: { color: '#8b93a5', flex: '0 0 auto' } }, k),
        h('span', {
          key: 'v',
          style: {
            color: c || '#dfe7f5', fontWeight: 600, marginLeft: 'auto',
            fontVariantNumeric: 'tabular-nums', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          },
        }, String(v)),
      ]);

      const s = st.stats;
      const head = h('div', { key: 'h', style: { display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 } }, [
        h('span', {
          key: 't', style: { fontSize: 13, fontWeight: 600, letterSpacing: '.08em', color: '#e8ecf4', flex: '0 0 auto' },
        }, '记忆星系'),
        h('span', { key: 'n', style: { color: '#6b7689', fontSize: 11, marginLeft: 'auto', whiteSpace: 'nowrap' } },
          st.phase === 'ready' ? st.total + ' 条' : ''),
      ]);

      const body = [];
      if (st.phase === 'loading') body.push(h('div', { key: 'l', style: { color: '#6b7689' } }, '读取中…'));
      else if (st.phase === 'ready' && s) {
        body.push(row('未闭环', s.pending || 0, '#ff6b7a'));
        body.push(row('热', s.hot || 0, '#ffc24d'));
        body.push(row('冷', s.cold || 0, '#7aa2ff'));
        body.push(row('疤痕', s.scar || 0, '#c07bff'));
        body.push(row('归档', s.archived || 0, '#7b8494'));
        if (st.pending.length) {
          body.push(h('div', { key: 'sec', style: { color: '#5f6a80', fontSize: 10.5, letterSpacing: '.14em', marginTop: 4 } }, '还没办完'));
          for (const n of st.pending) {
            body.push(h('div', {
              key: 'p' + n.id,
              title: n.title,
              style: {
                color: '#dfe7f5', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                borderLeft: '2px solid rgba(255,79,99,.55)', paddingLeft: 7, minWidth: 0,
              },
            }, n.title));
          }
        }
      } else {
        body.push(h('div', { key: 'w', style: { color: '#8b93a5' } },
          '星图要用画布，放侧栏会被挤坏；完整星图请打开顶部「记忆」标签。'));
        if (st.err) body.push(h('div', { key: 'e', style: { color: '#7d8798', fontSize: 11, wordBreak: 'break-word' } }, st.err));
      }

      body.push(h('div', {
        key: 'f',
        style: { marginTop: 'auto', paddingTop: 8, borderTop: '1px solid #161c2a', color: '#5f6a80', fontSize: 11 },
      }, '点侧栏「记忆星系」入口 → 全屏星图（无输入框）'));

      return h('div', { style: wrap }, [head].concat(body));
    }

    /* ---------- 宽度自适应壳：够宽才画星图，窄了就退回文本卡片 ---------- */
    function AutoView(props) {
      const ref = useRef(null);
      const [wide, setWide] = useState(false);
      useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        const measure = () => { try { setWide(el.clientWidth >= 380); } catch { /* ignore */ } };
        measure();
        let ro = null;
        if (typeof ResizeObserver !== 'undefined') {
          ro = new ResizeObserver(measure);
          ro.observe(el);
          return () => { try { ro.disconnect(); } catch { /* ignore */ } };
        }
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
      }, []);
      return h('div', {
        ref,
        style: { width: '100%', minWidth: 0, height: '100%', minHeight: 240, boxSizing: 'border-box', overflow: 'hidden' },
      }, wide ? h(GalaxyView, props) : h(PanellistView, props));
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        /* 构建戳 + 槽位清单：既方便真机核对"跑的是哪一版"，也用来确认侧栏入口是否真的注册上了 */
        const BUILD = '12-03 19:21';
        try { window.__MG_BUILD__ = BUILD; } catch { /* ignore */ }
        const slots = [];
        window.__MG_SLOTS__ = slots;
        /* DEV ONLY：插件一加载就回报一次，用来确认通道通不通（不需要打开标签页） */
        try { probe('apply'); setTimeout(() => probe('apply+2s'), 2000); } catch { /* ignore */ }

        /* 空白星系里点「总结过去记忆」→ iframe postMessage 过来：
           把触发句复制进剪贴板，再回一条提示让 iframe 自己显示（不往 document.body 加节点）。 */
        ctx.effect(() => {
          const say = '总结过去记忆';
          const onMsg = (ev) => {
            const d = ev && ev.data;
            if (!d || d.type !== 'mg-harvest') return;
            let note = '直接对我说一句：' + say;
            try {
              if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(say).then(() => {}, () => {});
                note = '已复制「' + say + '」，粘贴到输入框发送即可';
              }
            } catch (e) { /* ignore */ }
            try { if (ev.source) ev.source.postMessage({ type: 'mg-harvest-done', text: note }, '*'); } catch (e) { /* ignore */ }
          };
          window.addEventListener('message', onMsg);
          return () => { try { window.removeEventListener('message', onMsg); } catch (e) { /* ignore */ } };
        }, 'memory-galaxy:harvest-msg');

        /* 真机崩溃自动回传：任何未捕获错误立刻打一条探针，带着消息，省掉"你再描述一遍" */
        try {
          const pushErr = (kind, msg) => {
            try { (window.__MG_ERR__ = window.__MG_ERR__ || []).push(kind + ': ' + msg); } catch (e) { /* ignore */ }
            try { probe(kind); } catch (e) { /* ignore */ }
          };
          window.addEventListener('error', (ev) => {
            const m = (ev && ev.message) || 'unknown';
            if (/Failed to load resource|404/.test(m)) return;
            pushErr('err', m + ' @' + ((ev && ev.filename) || '') + ':' + ((ev && ev.lineno) || 0));
          });
          window.addEventListener('unhandledrejection', (ev) => {
            const r = ev && ev.reason;
            pushErr('reject', String((r && r.message) || r).slice(0, 160));
          });
        } catch (e) { /* ignore */ }
        ctx.effect(() => {
          try {
            if (typeof ctx.inject === 'function') {
              const dispose = ctx.inject(['remote', 'remote.workspaceFiles'], (c) => {
                const r = c && c.remote ? c.remote : null;
                wfSvc = r && r.workspaceFiles ? r.workspaceFiles : null;
                return () => { wfSvc = null; };
              });
              return () => { if (typeof dispose === 'function') dispose(); };
            }
            return () => { wfSvc = null; };
          } catch (e) {
            wfSvc = null;
            return () => { };
          }
        }, 'memory-galaxy:remote');

        /* sessions 服务：侧栏的 props 不带 sessionId，这是最可靠的一条来源 */
        ctx.effect(() => {
          try {
            if (typeof ctx.inject !== 'function') return () => { };
            const off = ctx.inject(['sessions'], (c) => {
              sessionsSvc = c && c.sessions ? c.sessions : null;
              return () => { sessionsSvc = null; };
            });
            return () => { if (typeof off === 'function') off(); };
          } catch (e) {
            return () => { };
          }
        }, 'memory-galaxy:sessions');

        const reg = (name, def, comp) => {
          try {
            ctx.slots.inject(name, () => ctx.slots.register(def, comp));
            slots.push(name);
          } catch (e) { slots.push(name + ':ERR ' + (e && e.message ? e.message : e)); }
        };

        /* 主区全屏视图（main.key 必须与某个入口的 id 相同才会被打开）。
           用户明确不要左侧栏入口，所以默认不注册（mainOn=false）；
           需要时可在控制台 window.__MG_MAIN__(true) 临时打开做验证。 */
        let mainOn = false;
        let disposeMain = null;
        const setMain = (on, ctx2) => {
          const want = !!on;
          if (want === !!disposeMain) return;
          if (want) {
            try {
              const off = ctx2.slots.inject('main', () => ctx2.slots.register(
                { name: 'main', key: 'memory-galaxy' },
                (p) => h(ViewBoundary, null, h(GalaxyView, Object.assign({}, p, { host: 'main' }))),
              ));
              disposeMain = typeof off === 'function' ? off : () => {};
              slots.push('main');
            } catch (e) { slots.push('main:ERR ' + (e && e.message ? e.message : e)); }
          } else {
            try { disposeMain(); } catch (e) { /* ignore */ }
            disposeMain = null;
          }
        };
        setMain(mainOn, ctx);
        try { window.__MG_MAIN__ = (on) => setMain(on, ctx); } catch { /* ignore */ }

        /* ---------- 全屏切换（HUD 按钮用） ----------
         * DSH 切主区的真实 API 是 layout.selectPanel(id)（真机报错日志里露出来的）。
         * 进：注册 main(key=memory-galaxy) → selectPanel('memory-galaxy') → 对话区被替换，输入框消失。
         * 退：注销 main → clearPanel() / selectPanel('conversation')。
         * 不注册 sidebar.panellist（用户明确不要左侧栏出现东西）。 */
        let layoutSvc = null;
        let layoutHow = 'none';
        /* ctx.layout 可能是"直接属性"而不是 cordis 服务，逐条试 */
        try {
          if (ctx && ctx.layout && typeof ctx.layout.selectPanel === 'function') { layoutSvc = ctx.layout; layoutHow = 'ctx.layout'; }
        } catch (e) { /* ignore */ }
        if (!layoutSvc) {
          try {
            const l = (typeof ctx.get === 'function') ? ctx.get('layout') : null;
            if (l && typeof l.selectPanel === 'function') { layoutSvc = l; layoutHow = 'get'; }
          } catch (e) { /* ignore */ }
        }
        if (!layoutSvc) {
          try {
            if (typeof ctx.inject === 'function') {
              ctx.inject(['layout'], (c) => {
                const l = (c && c.layout) || null;
                if (l && typeof l.selectPanel === 'function') { layoutSvc = l; layoutHow = 'inject'; }
                return () => { /* keep */ };
              });
            }
          } catch (e) { /* ignore */ }
        }
        try {
          window.__MG_LAYOUT__ = () => layoutSvc;
          setTimeout(() => { try { probe('layout:' + layoutHow + (layoutSvc ? '/ok' : '/none')); } catch (e) { /* ignore */ } }, 900);
        } catch { /* ignore */ }

        /* 首次加载自动进一次全屏：这样"打开就能看到铺满的星图、输入框让位"，
           也让我能靠系统截图自己验证（DSH 窗口我无法点击）。用户点「退出全屏」即可回对话。 */
        try {
          if (false && !window.__MG_AUTOFS__) {   /* 已禁用：真机验证会切到 main 但组件白屏，等修好再开 */
            window.__MG_AUTOFS__ = true;
            setTimeout(() => {
              try {
                if (layoutSvc && typeof layoutSvc.selectPanel === 'function') {
                  setMain(true, ctx);
                  layoutSvc.selectPanel('memory-galaxy');
                  probe('autofs:on');
                } else {
                  probe('autofs:nolayout');
                }
              } catch (e) { probe('autofs:err ' + (e && e.message ? e.message : e)); }
            }, 1200);
          }
        } catch (e) { /* ignore */ }

        try { window.__MG_SET_FS__ = (v) => setFullscreen(v); } catch (e) { /* ignore */ }
        const setFullscreen = (on) => {
          try {
            setMain(!!on, ctx);
            const L = layoutSvc;
            if (on) {
              if (L && typeof L.selectPanel === 'function') L.selectPanel('memory-galaxy');
              else slots.push('fs:no-selectPanel');
            } else if (L) {
              /* 官方文档：selectPanel(null) 选回 Conversation，且不改变当前会话 */
              if (typeof L.selectPanel === 'function') L.selectPanel(null);
              else if (typeof L.clearPanel === 'function') L.clearPanel();
            }
            try { probe('fs:' + (on ? 'on' : 'off') + '/' + (L ? 'ok' : 'nolayout')); } catch (e) { /* ignore */ }
            return true;
          } catch (e) {
            try { slots.push('fs:ERR ' + (e && e.message ? e.message : e)); } catch (e2) { /* ignore */ }
            return false;
          }
        };
        try { window.__MG_FULLSCREEN__ = setFullscreen; } catch { /* ignore */ }

        reg('conversation.view',
          { name: 'conversation.view', id: 'memory-galaxy', order: 60, label: () => '记忆' },
          (p) => h(ViewBoundary, null, h(GalaxyView, p)));

        /* 左侧栏入口：用户要求去掉（曾把侧栏挤成一条线，吓到过他）。
           不要再加回来；需要时用 main 视图 + 其它入口。 */
        // reg('sidebar.panellist', { name:'sidebar.panellist', id:'memory-galaxy', order:60, label:()=>'记忆星系' }, PanellistView);

        /* 右侧栏标签：宽了就画星图，窄了自动退回卡片（AutoView） */
        reg('sidebar.right.pane.tab',
          { name: 'sidebar.right.pane.tab', key: 'memory-galaxy' },
          (p) => h(ViewBoundary, null, h(AutoView, p)));
        reg('sidebar.right.pane.tab.title',
          { name: 'sidebar.right.pane.tab.title', key: 'memory-galaxy' },
          () => h('span', null, '记忆'));
      },
    };
  },
});
