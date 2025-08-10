### main.go

- добавлена логика с получением версии сервиса из переменных окружения и обработки фича флага
- проба теперь на /health

### deployment-v1.yaml / deployment-v1.yaml

- добавлены переменные окружения для v1/v2 по описанной в задаче логике
- пробы теперь на /health

### destinationrule.yaml

- subsets - для перенаправления траффика между v1/v2
- connectionPool и outlierDetection для circuit breaking

### virtualservice.yaml

- роутинг для заголовка X-Feature-Enabled: true
- настройки ретраев

### envoyfilter.yaml

- добавлен кастомный фильтр с x-route-to-subset = v2 если передан X-Feature-Enabled = true

### gateway.yaml

- маппинг Istio на 80 порт для всех хостов
